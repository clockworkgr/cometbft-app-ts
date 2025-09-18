/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  RequestApplySnapshotChunk,
  RequestCheckTx, RequestCommit, RequestEcho, RequestExtendVote, RequestFinalizeBlock, RequestFlush, RequestInfo, RequestInitChain, RequestListSnapshots, RequestLoadSnapshotChunk, RequestOfferSnapshot, RequestPrepareProposal, RequestProcessProposal, RequestQuery, RequestVerifyVoteExtension, ResponseApplySnapshotChunk, ResponseCheckTx, ResponseCommit, ResponseEcho, ResponseExtendVote, ResponseFinalizeBlock, ResponseFlush, ResponseInfo, ResponseInitChain, ResponseListSnapshots, ResponseLoadSnapshotChunk, ResponseOfferSnapshot, ResponsePrepareProposal, ResponseProcessProposal, ResponseQuery, ResponseVerifyVoteExtension,
} from "../gen/tendermint/abci/types";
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
    async echo(req?: RequestEcho): Promise<ResponseEcho> {
      console.log("Echo called with args:", req);
      return {
        message: req?.message ?? "",
      };
    },
    async flush(req: RequestFlush): Promise<ResponseFlush> {
      console.log("Flush called with args:", req);
      return {
      };
    },
    // ABCI
    async info(req: RequestInfo): Promise<ResponseInfo> {
      const appHash = await kv.appHash();
      console.log("Info called with args:", req);
      return {
        data: "abci-plus-ts",
        version: "1.0.0",
        appVersion: 1,
        lastBlockHeight: 0,
        lastBlockAppHash: appHash,
      };
    },
    async initChain(req: RequestInitChain): Promise<ResponseInitChain> {
      console.log("InitChain called with args:", req);
      return {
        consensusParams: undefined,
        validators: [],
        appHash: new Uint8Array(),
      };
    },
    async query(req: RequestQuery): Promise<ResponseQuery> {
      console.log("Query called with args:", req);
      const keyBytes = ensureUint8Array(req.data);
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
    async commit(req: RequestCommit): Promise<ResponseCommit> {
      console.log("Commit called with args:", req);
      return {
        retainHeight: 0,
      };
    },

    async checkTx(req: RequestCheckTx): Promise<ResponseCheckTx> {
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
    async prepareProposal(req: RequestPrepareProposal): Promise<ResponsePrepareProposal> {
      console.log("PrepareProposal called with args:", req);
      const filtered = (req.txs ?? []).filter((tx: any) => parseTx(tx) !== null);
      return {
        txs: filtered,
      };
    },
    async processProposal(req: RequestProcessProposal): Promise<ResponseProcessProposal> {
      for (const tx of req.txs ?? []) {
        if (!parseTx(tx)) return {
          status: 2,
        };
      }
      return {
        status: 1,
      };
    },
    async extendVote(req: RequestExtendVote): Promise<ResponseExtendVote> {
      console.log("ExtendVote called with args:", req);
      const appHash = await kv.appHash();
      return {
        voteExtension: appHash,
      };
    },
    async verifyVoteExtension(req: RequestVerifyVoteExtension): Promise<ResponseVerifyVoteExtension> {
      console.log("VerifyVoteExtension called with args:", req);
      return {
        status: 1,
      };
    },
    async finalizeBlock(req: RequestFinalizeBlock): Promise<ResponseFinalizeBlock> {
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
    async listSnapshots(req: RequestListSnapshots): Promise<ResponseListSnapshots> {
      console.log("ListSnapshots called with args:", req);
      return {
        snapshots: [],
      };
    },
    async offerSnapshot(req: RequestOfferSnapshot): Promise<ResponseOfferSnapshot> {
      console.log("OfferSnapshot called with args:", req);
      return {
        result: 2, // ABORT - we don't support snapshots
      };
    },
    async loadSnapshotChunk(req: RequestLoadSnapshotChunk): Promise<ResponseLoadSnapshotChunk> {
      console.log("LoadSnapshotChunk called with args:", req);
      return {
        chunk: new Uint8Array(),
      };
    },
    async applySnapshotChunk(req: RequestApplySnapshotChunk): Promise<ResponseApplySnapshotChunk> {
      console.log("ApplySnapshotChunk called with args:", req);
      return {
        result: 2, // ABORT - we don't support snapshots
        refetchChunks: [],
        rejectSenders: [],
      };
    },
  };
}
