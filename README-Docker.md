# Running CometBFT with Docker

This setup provides a containerized CometBFT blockchain instance that works with the ABCI TypeScript application.

## Quick Start

1. **Start the blockchain**:
   ```bash
   docker-compose up -d
   ```

2. **View logs**:
   ```bash
   # View CometBFT logs
   docker-compose logs -f cometbft
   
   # View ABCI app logs
   docker-compose logs -f abci-app
   ```

3. **Test the blockchain**:
   ```bash
   chmod +x scripts/test-blockchain.sh
   ./scripts/test-blockchain.sh
   ```

4. **Stop the blockchain**:
   ```bash
   docker-compose down
   ```

## Services

- **CometBFT Node**: Runs on port 26657 (RPC) and 26656 (P2P)
- **ABCI Application**: Runs on port 26658

## Manual Testing

### Send a transaction
```bash
# Format: key|value
TX_DATA="mykey|myvalue"
curl "http://localhost:26657/broadcast_tx_commit?tx=\"$TX_DATA\""
```

### Query a value
```bash
# Query by key (base64 encoded)
QUERY_KEY="mykey"
curl "http://localhost:26657/abci_query?data=\"$QUERY_KEY\"" | jq '.result.response.value' | base64 -d
```

### Check blockchain status
```bash
curl http://localhost:26657/status | jq '.'
```

## Configuration

The CometBFT configuration is automatically set up with:
- 1-second block time for faster testing
- External ABCI connection to the TypeScript app
- Enabled RPC server for API access

## Data Persistence

Blockchain data is stored in a Docker volume `cometbft_data` and persists between container restarts.

To reset the blockchain:
```bash
docker-compose down -v  # Removes volumes
docker-compose up -d
```