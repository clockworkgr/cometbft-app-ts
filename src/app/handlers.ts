/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ensureUint8Array,
} from "../utils/encoding";
import type {
  KVStore,
} from "./kv";

function parseTx(tx: any): {
  key: Uint8Array
  value: Uint8Array
} | null {
  console.log(tx);
  const txBytes = ensureUint8Array(tx);
  console.log("tx as string:", Buffer.from(txBytes).toString());
  console.log("tx bytes:", txBytes);

  const idx = txBytes.indexOf(0x7c); // '|'
  if (idx < 0) return null;
  return {
    key: txBytes.slice(0, idx),
    value: txBytes.slice(idx + 1),
  };
}

export function makeHandlers(kv: KVStore) {
  return {
    async info(...args: unknown[]) {
      const appHash = await kv.appHash();
      console.log("Info called with args:", args);
      return {
        data: "abci-plus-ts",
        version: "1.0.0",
        appVersion: 1,
        lastBlockHeight: 0,
        lastBlockAppHash: appHash,
      };
    },
    async initChain(...args: unknown[]) {
      console.log("InitChain called with args:", args);
      return {
        consensusParams: undefined,
        validators: [],
        appHash: new Uint8Array(),
      };
    },
    async query(req: any) {
      console.log("Query called with args:", req);
      const keyBytes = ensureUint8Array(req.key ?? req.data);
      const val = keyBytes.length > 0 ? await kv.get(keyBytes) : undefined;
      return {
        code: 0,
        log: "",
        info: "",
        index: 0,
        key: keyBytes,
        value: val ?? new Uint8Array(),
        proofOps: undefined,
        height: 0,
        codespace: "",
      };
    },
    async commit(...args: unknown[]) {
      console.log("Commit called with args:", args);
      return {
        retainHeight: 0,
      };
    },

    async checkTx(req: any) {
      console.log("CheckTx called with args:", req);
      const ok = !!parseTx(req.tx);
      return {
        code: ok ? 0 : 1,
        data: new Uint8Array(),
        log: ok ? "" : "malformed tx",
        info: "",
        gasWanted: 0,
        gasUsed: 0,
        events: [],
        codespace: "",
      };
    },

    // ABCI++
    async prepareProposal(req: any) {
      console.log("PrepareProposal called with args:", req);
      const filtered = (req.txs ?? []).filter((tx: any) => parseTx(tx) !== null);
      return {
        txs: filtered,
      };
    },
    async processProposal(req: any) {
      for (const tx of req.txs ?? []) {
        if (!parseTx(tx)) return {
          status: 2,
        };
      }
      return {
        status: 1,
      };
    },
    async extendVote(_req: any) {
      console.log("ExtendVote called with args:", _req);
      const appHash = await kv.appHash();
      return {
        voteExtension: appHash,
      };
    },
    async verifyVoteExtension(_req: any) {
      console.log("VerifyVoteExtension called with args:", _req);
      return {
        status: 1,
      };
    },
    async finalizeBlock(req: any) {
      console.log("FinalizeBlock called with args:", req);
      const txResults: any[] = [];
      for (const tx of req.txs ?? []) {
        const parsed = parseTx(tx);
        if (!parsed) {
          txResults.push({
            code: 1,
            log: "malformed tx",
            data: new Uint8Array(),
            events: [],
            gasWanted: 0,
            gasUsed: 0,
            codespace: "",
          });
          continue;
        }
        await kv.set(parsed.key, parsed.value);
        console.log(`Stored: ${Buffer.from(parsed.key).toString()} = ${Buffer.from(parsed.value).toString()}`);
        txResults.push({
          code: 0,
          log: "",
          data: new Uint8Array(),
          events: [],
          gasWanted: 0,
          gasUsed: 0,
          codespace: "",
        });
      }
      const appHash = await kv.appHash();
      return {
        events: [],
        txResults,
        validatorUpdates: [],
        consensusParamUpdates: undefined,
        appHash,
      };
    },
  };
}
