# canary-step0-scratch
Throwaway repository for Canary's Step 0 GitHub checks. Nothing real lives here.

## toy-orders

A small Node service with no dependencies, under `src/`, with `node:test` tests under `test/` (`node --test`).
Canary's local reproduce-and-fix trials use it. It carries three known bugs, and each stays quiet in a running
service unless its control file exists (see `control/README.md`):

- a profile request with no signed-in user fails instead of answering 401;
- an order placed while the warehouse is down ends the process;
- the price cache never drops an entry.
