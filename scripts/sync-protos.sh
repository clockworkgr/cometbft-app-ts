#!/usr/bin/env bash
set -euo pipefail


COMETBFT_REPO="https://raw.githubusercontent.com/cometbft/cometbft"
COMETBFT_PROTO_REF="v0.38.17" # <-- pin the exact version you target


# Clean proto dir (keep if you vendor)
rm -rf proto
mkdir -p proto


# List of proto roots to fetch. Adjust as needed.
PATHS=(
"proto/tendermint/abci/types.proto"
"proto/tendermint/types/types.proto"
"proto/tendermint/types/params.proto"
"proto/tendermint/types/block.proto"
"proto/tendermint/types/validator.proto"
"proto/tendermint/types/evidence.proto"
"proto/tendermint/crypto/keys.proto"
"proto/tendermint/crypto/proof.proto"
"proto/tendermint/libs/bits/types.proto"
"proto/tendermint/version/types.proto"
"proto/tendermint/p2p/types.proto"
"proto/tendermint/state/types.proto"
)


for p in "${PATHS[@]}"; do
mkdir -p "proto/$(dirname "${p#proto/}")"
curl -fsSL "$COMETBFT_REPO/$COMETBFT_PROTO_REF/$p" -o "proto/${p#proto/}"
echo "fetched $p"
# Also fetch all imports referenced by the file? For simplicity, we include a superset above.
done


echo "Protos synced at $COMETBFT_PROTO_REF"