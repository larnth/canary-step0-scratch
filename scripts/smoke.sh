#!/usr/bin/env bash
# Run a reversible stock regression on a Docker daemon used for testing.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
out=
if [[ $# != 0 ]]; then
  if [[ $# != 2 || "$1" != --export || ! -d "$2" ]]; then
    echo "Usage: scripts/smoke.sh [--export EXISTING_DIRECTORY]" >&2
    exit 2
  fi
  out=$(cd "$2" && pwd)
  for name in stock-image.tar.gz image-id.txt compose.yaml SHA256SUMS; do
    [[ ! -e "$out/$name" && ! -L "$out/$name" ]] || { echo "Output $name already exists." >&2; exit 1; }
  done
fi
work=$(mktemp -d "${TMPDIR:-/tmp}/canary-toy-smoke.XXXXXXXX")
project=$(basename "$work" | tr '[:upper:].' '[:lower:]-')
tree="$work/tree"
baseline=$(git -C "$root" rev-parse HEAD)
tags=()
started=false
canonical_tag=
canonical_id=

compose() {
  docker compose --project-name "$project" --file "$tree/compose.yaml" "$@"
}
cleanup() {
  result=$?
  if $started; then compose down --timeout 5 || result=1; fi
  if [[ -n "$canonical_tag" ]] && [[ $(docker image inspect --format '{{.Id}}' "$canonical_tag" 2>/dev/null) == "$canonical_id" ]]; then
    docker image rm "$canonical_tag" >/dev/null || result=1
  fi
  if (( ${#tags[@]} )); then docker image rm "${tags[@]}" >/dev/null || result=1; fi
  rm -rf "$work"
  exit "$result"
}
trap cleanup EXIT

# Only the committed snapshot and its private clone are used for this trial.
git clone --quiet --no-local "$root" "$tree"
git -C "$tree" checkout --quiet --detach "$baseline"
build_revision() {
  export TOY_REVISION
  TOY_REVISION=$(git -C "$tree" rev-parse HEAD)
  export TOY_IMAGE="$project:$TOY_REVISION"
  docker build --build-arg "TOY_REVISION=$TOY_REVISION" --tag "$TOY_IMAGE" "$tree"
  tags+=("$TOY_IMAGE")
}

assert_container() {
  local container=$1 wanted_health=$2 wanted_value=$3
  docker inspect "$container" | node -e '
    const assert = require("node:assert/strict");
    const [c] = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    const host = c.HostConfig;
    assert.equal(host.NetworkMode, "none");
    assert.equal(Object.keys(host.PortBindings ?? {}).length, 0);
    assert.equal(c.Mounts.length, 0);
    assert.equal(host.ReadonlyRootfs, true);
    assert.equal(c.Config.User, "1000:1000");
    assert.deepEqual(host.CapDrop, ["ALL"]);
    assert.ok(host.SecurityOpt.includes("no-new-privileges:true"));
    assert.equal(host.Memory, 96 * 1024 * 1024);
    assert.equal(host.MemorySwap, host.Memory);
    assert.equal(host.NanoCpus, 250000000);
    assert.equal(host.PidsLimit, 32);
    assert.equal(host.LogConfig.Config["max-size"], "1m");
    assert.equal(host.LogConfig.Config["max-file"], "2");
    assert.equal(c.Config.Labels["canary.monitor"], "true");
    assert.equal(c.Config.Labels["org.opencontainers.image.revision"], process.env.TOY_REVISION);
    assert.equal(c.Config.Labels["org.opencontainers.image.source"], "https://github.com/larnth/canary-step0-scratch");
  '
  docker exec "$container" wget -q -T 2 -O - http://127.0.0.1:8080/stock | node -e '
    const stock = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    require("node:assert/strict").equal(stock.available, Number(process.argv[1]));
  ' "$wanted_value"
  local headers status=200
  if [[ $wanted_health == unhealthy ]]; then status=503; fi
  headers=$(docker exec "$container" wget -S -T 2 -O /dev/null http://127.0.0.1:8080/healthz 2>&1) || {
    [[ $wanted_health == unhealthy ]] || return 1
  }
  if [[ "$headers" != *"HTTP/1.1 $status "* ]]; then
    echo "Unexpected HTTP response from the stock health check." >&2
    return 1
  fi
}

check_revision() {
  local wanted=$1 value=$2 container state deadline
  started=true
  compose up --detach --no-build --no-deps stock
  container=$(compose ps -q stock)
  deadline=$((SECONDS + 75))
  while (( SECONDS < deadline )); do
    state=$(docker inspect --format '{{.State.Health.Status}}' "$container")
    if [[ $state == "$wanted" ]]; then
      assert_container "$container" "$wanted" "$value"
      echo "Verified $TOY_REVISION: $wanted, available stock $value."
      return 0
    fi
    sleep 2
  done
  echo "Expected Docker health $wanted, last observed $state." >&2
  return 1
}

build_revision
healthy_image=$TOY_IMAGE
check_revision healthy 2

node --input-type=module - "$tree/src/stock.js" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const path = process.argv[2];
const text = readFileSync(path, "utf8");
const healthy = "return stock - reserved;";
assert.equal(text.split(healthy).length, 2, "expected exactly one stock subtraction");
writeFileSync(path, text.replace(healthy, "return stock + reserved;"));
NODE
git -C "$tree" -c core.hooksPath=/dev/null -c user.name='Canary lab' \
  -c user.email='lab@example.invalid' -c commit.gpgSign=false commit --quiet -am "Seed the stock regression in the test clone"
build_revision
check_revision unhealthy 8

export TOY_REVISION="$baseline" TOY_IMAGE="$healthy_image"
check_revision healthy 2

if [[ -n "$out" ]]; then
  name="canary-toy-stock:$baseline"
  id=$(docker image inspect --format '{{.Id}}' "$healthy_image")
  if docker image inspect "$name" >/dev/null 2>&1; then
    if [[ $(docker image inspect --format '{{.Id}}' "$name") != "$id" ]]; then
      echo "Existing image tag $name points to a different image." >&2
      exit 1
    fi
  else
    docker tag "$healthy_image" "$name"
    canonical_tag=$name
    canonical_id=$id
  fi
  mkdir "$work/export"
  docker save "$name" | gzip -c > "$work/export/stock-image.tar.gz"
  printf '%s\n' "$id" > "$work/export/image-id.txt"
  cp "$tree/compose.yaml" "$work/export/compose.yaml"
  (
    cd "$work/export"
    files=(stock-image.tar.gz image-id.txt compose.yaml)
    if command -v sha256sum >/dev/null; then
      sha256sum "${files[@]}" > SHA256SUMS
    else
      shasum -a 256 "${files[@]}" > SHA256SUMS
    fi
    mv "${files[@]}" SHA256SUMS "$out/"
  )
fi
