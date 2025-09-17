import "dotenv/config";

import {
  makeHandlers,
} from "./app/handlers";
import {
  KVStore,
} from "./app/kv";
import {
  ABCIServer,
} from "./server/abciServer";

async function main() {
  const host = process.env.ABCI_HOST ?? "0.0.0.0";
  const port = parseInt(process.env.ABCI_PORT ?? "26658", 10);
  const backend = (process.env.KV_BACKEND ?? "memory") as "memory" | "level";
  const levelPath = process.env.LEVEL_PATH ?? ".data/abci-kv";

  const kv = await KVStore.create(backend, levelPath);
  const handlers = makeHandlers(kv);

  const server = new ABCIServer(host, port, handlers);
  await server.start();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
