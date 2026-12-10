# Canary stock lab

This repository holds the original Step 0 GitHub checks and a small inventory service for testing Canary's repair workflow. Five units in stock with three reserved should leave two available. `GET /stock` returns the numbers and `GET /healthz` checks the calculation. A wrong result returns HTTP 503 and Docker marks the container unhealthy.

## Run the checks

Run `node --test` on Node 22. On a test machine with Docker Compose, run `bash scripts/smoke.sh` from a committed checkout. It deploys the baseline, changes subtraction to addition in a temporary Git revision, observes Docker report unhealthy, then restores the original revision and verifies recovery.

## Deploy the tested service

Stock service CI publishes the verified healthy image for each tested revision. For a release from `main`, download the `stock-image-<commit>` artifact from the successful push run to a dedicated directory on the Docker host. Extract it there and use the full commit SHA for the release:

```sh
export TOY_REVISION='<full commit SHA>'
export TOY_IMAGE="canary-toy-stock:$TOY_REVISION"
sha256sum --check SHA256SUMS &&
  docker image load --input stock-image.tar.gz &&
  test "$(docker image inspect --format '{{.Id}}' "$TOY_IMAGE")" = "$(cat image-id.txt)" &&
  docker compose --project-name canary-toy-lab --file compose.yaml up --detach --no-build --no-deps --wait stock
```

Compose runs one stock service with 96 MiB of memory, a quarter of a CPU, 32 processes, and bounded logs. It listens on its own loopback interface. Docker runs the health check inside the container, and Canary observes the health and source revision through Docker. The deployment uses no host port, host mount, or provider key.

To inspect stock, run `docker compose --file compose.yaml exec -T stock wget -qO- http://127.0.0.1:8080/stock` with the same release variables set. To stop the lab, use `docker compose --project-name canary-toy-lab --file compose.yaml down`.

## Orders service

A second small service with no dependencies, under `src/orders/`, with tests under `test/orders/`. `node --test` runs
them with the stock tests. Canary's local reproduce-and-fix trials use it. The stock service, its image and its
workflow do not load it. It carries three known bugs, and each stays quiet in a running service
(`node src/orders/service.js`) unless its control file exists (see `control/README.md`):

- a profile request with no signed-in user fails instead of answering 401;
- an order placed while the warehouse is down ends the process;
- the price cache never drops an entry.
