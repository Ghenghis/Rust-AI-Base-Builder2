#!/bin/bash
echo "🔧 Rust Base Builder - Complete Fix Script"
echo "=========================================="

# Fix 1: Install NPM packages
echo "📦 Installing NPM packages..."
npm install --legacy-peer-deps

# Fix 2: Compile WASM (if Rust installed)
echo "🦀 Attempting WASM compilation..."
cd src/ai/wasm

if command -v cargo &> /dev/null; then
    echo "  Rust found, compiling..."
    cargo build --target wasm32-unknown-unknown --release
    
    if command -v wasm-pack &> /dev/null; then
        wasm-pack build --target web --out-dir ../../../public/wasm
    else
        echo "  wasm-pack not found, using basic compilation"
    fi
else
    echo "  Rust not installed - skipping WASM"
fi

cd ../../..

# Fix 3: Start services
echo "🚀 Starting all services..."
python websocket_bridge_server_fixed.py &
npm run dev

echo "✅ Fix complete! Check http://localhost:5173"
