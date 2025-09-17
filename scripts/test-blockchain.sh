#!/bin/bash
set -e

echo "Testing CometBFT blockchain..."

# Wait for services to be ready
echo "Waiting for services to start..."


# Test 1: Check if CometBFT is running
echo "1. Checking CometBFT status..."
curl -s http://localhost:36657/status | jq '.result.node_info.network' || echo "CometBFT not ready yet"

# Test 2: Send a transaction
echo "2. Sending a test transaction..."
TX_DATA=$(echo -n "some-key|some-value")
echo "Sending transaction with data: $TX_DATA"
curl -s "http://localhost:36657/broadcast_tx_commit?tx=\"$TX_DATA\"" | jq '.'

# Test 3: Query the value
echo "3. Querying the stored value..."
QUERY_KEY=$(echo -n "some-key")
echo "Querying with key: $QUERY_KEY"
RESPONSE=$(curl -s "http://localhost:36657/abci_query?data=\"$QUERY_KEY\"")
echo "Full query response:"
echo "$RESPONSE" | jq '.'
echo "Decoded value:"
echo "$RESPONSE" | jq -r '.result.response.value' | base64 -d
echo

# Test 4: Check blockchain height
echo "4. Checking blockchain height..."
curl -s http://localhost:36657/status | jq '.result.sync_info.latest_block_height'

echo "Blockchain tests completed!"