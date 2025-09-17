#!/bin/bash
set -e

# CometBFT data directory
CMTHOME="/cometbft/data"

# Check if CometBFT is already initialized
if [ ! -f "$CMTHOME/config/genesis.json" ]; then
    echo "Initializing CometBFT..."
    
    # Initialize CometBFT
    cometbft init 
    
    # Configure CometBFT to connect to ABCI app
    # Set ABCI connection to use TCP (external app)
    sed -i 's/proxy_app = "tcp:\/\/127.0.0.1:26658"/proxy_app = "tcp:\/\/abci-app:36658"/' "$CMTHOME/config/config.toml"
    
    # Enable RPC server
    sed -i 's/laddr = "tcp:\/\/127.0.0.1:26657"/laddr = "tcp:\/\/0.0.0.0:36657"/' "$CMTHOME/config/config.toml"
    
    # Set P2P listen address  
    sed -i 's/laddr = "tcp:\/\/0.0.0.0:26656"/laddr = "tcp:\/\/0.0.0.0:36656"/' "$CMTHOME/config/config.toml"
    
    # Reduce block time for faster testing
    sed -i 's/timeout_commit = "5s"/timeout_commit = "1s"/' "$CMTHOME/config/config.toml"
    
    echo "CometBFT initialized successfully"
else
    echo "CometBFT already initialized"
fi

echo "Starting CometBFT..."
exec cometbft node --log_level info