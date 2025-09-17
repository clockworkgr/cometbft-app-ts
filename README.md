# Boilerplate/reference ABCI app in TS

## Requires node v20+, pnpm, docker

To setup:

```bash
git clone git@github.com:clockworkgr/cometbft-app-ts.git
cd cometbft-app-ts
pnpm i
pnpm gen
docker compose build
```

To run: 

```bash
docker compose up -d
```

To stop:

```bash
docker compose down
```

To test (while running):

```bash
./scripts/test-blockchain.sh
```