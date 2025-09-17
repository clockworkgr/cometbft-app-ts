import {
  Level,
} from "level";

type Backend = "memory" | "level";

export class KVStore {
  private mem = new Map<string, Uint8Array>();
  private db?: Level<string, Uint8Array>;

  static async create(backend: Backend, levelPath?: string) {
    const kv = new KVStore();
    if (backend === "level") {
      kv.db = new Level(levelPath ?? ".data/abci-kv", {
        valueEncoding: "view",
      });
    }
    return kv;
  }

  async get(key: Uint8Array): Promise<Uint8Array | undefined> {
    if (this.db) {
      try {
        return await this.db.get(Buffer.from(key).toString("hex"));
      }
      catch { return undefined; }
    }
    return this.mem.get(Buffer.from(key).toString("hex"));
  }

  async set(key: Uint8Array, val: Uint8Array) {
    if (this.db) await this.db.put(Buffer.from(key).toString("hex"), val);
    else this.mem.set(Buffer.from(key).toString("hex"), val);
  }

  async appHash(): Promise<Uint8Array> {
    let size: number;
    if (this.db) {
      let count = 0;
      for await (const _ of this.db.keys()) {
        count++;
      }
      size = count;
    }
    else {
      size = this.mem.size;
    }
    const buf = Buffer.alloc(8);
    buf.writeBigUint64BE(BigInt(size));
    return buf;
  }
}
