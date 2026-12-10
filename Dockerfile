FROM node:22.23.5-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a
ARG TOY_REVISION
RUN test "${#TOY_REVISION}" = 40 && ! echo "$TOY_REVISION" | grep -q '[^0-9a-f]'
LABEL org.opencontainers.image.source="https://github.com/larnth/canary-step0-scratch" \
      org.opencontainers.image.revision="$TOY_REVISION"
WORKDIR /app
COPY package.json ./
COPY src/ src/
USER 1000:1000
HEALTHCHECK --interval=15s --timeout=3s --start-period=3s --retries=2 \
  CMD ["wget", "-q", "-T", "2", "-O", "/dev/null", "http://127.0.0.1:8080/healthz"]
CMD ["node", "src/server.js"]
