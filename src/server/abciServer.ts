import net from "node:net";

import {
  makeHandlers,
} from "../app/handlers";
import {
  Request,
  Response,
} from "../gen/tendermint/abci/types";
import {
  decodeUvarint, encodeUvarint,
} from "../utils/varint";

export type Handlers = ReturnType<typeof makeHandlers>;

export class ABCIServer {
  private server?: net.Server;
  constructor(private host: string, private port: number, private handlers: Handlers) {}

  async start() {
    this.server = net.createServer((socket) => {
      let buf = Buffer.alloc(0);

      socket.on("data", async (chunk) => {
        buf = Buffer.concat([buf, chunk]);
        try {
          while (buf.length > 0) {
            const {
              value: msgLen, bytes: lenBytes,
            } = decodeUvarint(buf, 0);
            if (buf.length < lenBytes + msgLen) break;
            const frame = buf.slice(lenBytes, lenBytes + msgLen);
            buf = buf.slice(lenBytes + msgLen);

            const req = Request.decode(frame);
            const response = await this.handleRequest(req);
            const encoded = Response.encode(response).finish();
            const header = encodeUvarint(encoded.length);
            socket.write(Buffer.concat([header, Buffer.from(encoded)]));
          }
        }
        catch (e) {
          console.error("ABCI error:", e);
          socket.destroy();
        }
      });
    });

    await new Promise<void>(resolve => this.server!.listen(this.port, this.host, resolve));
    console.log(`ABCI listening on ${this.host}:${this.port}`);
  }

  private async handleRequest(req: Request): Promise<Response> {
    if (req.echo) {
      return {
        echo: {
          message: req.echo.message ?? "",
        },
      };
    }
    if (req.flush) {
      return {
        flush: {
        },
      };
    }
    if (req.info) {
      const info = await this.handlers.info();
      return {
        info,
      };
    }
    if (req.initChain) {
      const initChain = await this.handlers.initChain();
      return {
        initChain,
      };
    }
    if (req.query) {
      const query = await this.handlers.query(req.query);
      return {
        query,
      };
    }
    if (req.checkTx) {
      const checkTx = await this.handlers.checkTx(req.checkTx);
      return {
        checkTx,
      };
    }
    if (req.commit) {
      const commit = await this.handlers.commit();
      return {
        commit,
      };
    }
    if (req.prepareProposal) {
      const prepareProposal = await this.handlers.prepareProposal(req.prepareProposal);
      return {
        prepareProposal,
      };
    }
    if (req.processProposal) {
      const processProposal = await this.handlers.processProposal(req.processProposal);
      return {
        processProposal,
      };
    }
    if (req.extendVote) {
      const extendVote = await this.handlers.extendVote(req.extendVote);
      return {
        extendVote,
      };
    }
    if (req.verifyVoteExtension) {
      const verifyVoteExtension = await this.handlers.verifyVoteExtension(req.verifyVoteExtension);
      return {
        verifyVoteExtension,
      };
    }
    if (req.finalizeBlock) {
      const finalizeBlock = await this.handlers.finalizeBlock(req.finalizeBlock);
      return {
        finalizeBlock,
      };
    }
    if (req.listSnapshots) {
      return {
        listSnapshots: {
          snapshots: [],
        },
      };
    }
    if (req.offerSnapshot) {
      return {
        offerSnapshot: {
          result: 2, // ABORT - we don't support snapshots
        },
      };
    }
    if (req.loadSnapshotChunk) {
      return {
        loadSnapshotChunk: {
          chunk: new Uint8Array(),
        },
      };
    }
    if (req.applySnapshotChunk) {
      return {
        applySnapshotChunk: {
          result: 2, // ABORT - we don't support snapshots
          refetchChunks: [],
          rejectSenders: [],
        },
      };
    }

    // Default to echo for unknown requests
    return {
      echo: {
        message: "",
      },
    };
  }
}
