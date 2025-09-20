#!/usr/bin/env python3
"""
Rust AI Base Builder - Main Entry Point
Production-ready AI server with WebSocket support
"""

import asyncio
import logging
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Load environment
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

async def main():
    """Main application entry point"""
    logger.info("Starting Rust AI Base Builder...")
    
    # Check for essential directories
    essential_dirs = ['Bases', 'RUST-Plugins', 'models', 'src', 'config']
    for dir_name in essential_dirs:
        dir_path = Path(dir_name)
        if dir_path.exists():
            logger.info(f"✓ Found {dir_name} directory")
        else:
            logger.warning(f"✗ Missing {dir_name} directory")
    
    # Try to import the production server
    try:
        from production_ready_ai_server import start_server
        logger.info("Starting production server...")
        await start_server()
    except ImportError:
        logger.warning("Production server not found, starting basic server...")
        # Basic WebSocket server
        import websockets
        
        async def handler(websocket, path):
            logger.info(f"Client connected from {websocket.remote_address}")
            try:
                async for message in websocket:
                    logger.info(f"Received: {message}")
                    await websocket.send(f"Echo: {message}")
            except websockets.exceptions.ConnectionClosed:
                logger.info("Client disconnected")
        
        server = await websockets.serve(handler, "0.0.0.0", 8765)
        logger.info("WebSocket server running on port 8765")
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Shutting down...")
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        sys.exit(1)
