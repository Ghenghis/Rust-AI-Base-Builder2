# Fix WebSocket connection errors in Rust Base Builder AI

Your Rust Base Builder AI application has two critical issues preventing the WebSocket connection between your React frontend (localhost:5173) and Python backend (ws://localhost:8765). Here's a systematic approach to diagnose and fix both the WebSocket server startup failure and the JSON parsing error.

## Immediate diagnostic steps

**First, verify if your WebSocket server is actually running.** Open a terminal and check if anything is listening on port 8765:

```bash
# On Linux/Mac
lsof -i :8765

# On Windows
netstat -an | findstr :8765
```

If nothing appears, your server isn't starting. If something else is using the port, you'll need to kill that process first.

**Next, test if Python dependencies are installed.** Run these commands in your project directory:

```bash
python -c "import websockets; print(websockets.__version__)"
python -c "import asyncio; print('asyncio available')"
```

If you get import errors, install the missing packages:

```bash
pip install websockets
```

## Debugging the complete_websocket_server.py startup

The most common reason your server isn't starting is a silent crash during initialization. Add this diagnostic wrapper to your complete_websocket_server.py file:

```python
#!/usr/bin/env python
import asyncio
import logging
import json
from websockets.asyncio.server import serve

# Enable detailed logging
logging.basicConfig(
    format="%(asctime)s %(name)s %(levelname)-8s %(message)s",
    level=logging.DEBUG
)
logger = logging.getLogger(__name__)

async def handler(websocket):
    """Handle WebSocket connections with proper JSON validation"""
    try:
        logger.info(f"New connection from {websocket.remote_address}")
        async for message in websocket:
            try:
                # Validate incoming JSON
                data = json.loads(message)
                logger.debug(f"Received: {data}")
                
                # Echo back with validation
                response = {"status": "success", "echo": data}
                await websocket.send(json.dumps(response))
                
            except json.JSONDecodeError as e:
                logger.error(f"JSON decode error: {e}")
                error_response = {"error": "Invalid JSON", "details": str(e)}
                await websocket.send(json.dumps(error_response))
                
    except Exception as e:
        logger.error(f"Handler error: {e}")

async def main():
    """Start WebSocket server with proper error handling"""
    try:
        async with serve(handler, "localhost", 8765) as server:
            logger.info("WebSocket server started on ws://localhost:8765")
            await server.serve_forever()
    except OSError as e:
        if "Address already in use" in str(e):
            logger.error("Port 8765 is already in use!")
            logger.error("Run: lsof -i :8765 to find what's using it")
        else:
            logger.error(f"Server startup error: {e}")
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        raise

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Server stopped by user")
```

Run this modified server and watch for error messages:

```bash
python complete_websocket_server.py
```

## Common server startup problems and fixes

**Port already in use error** manifests as "Address already in use" in the logs. Find and kill the process:

```bash
# Find the process
lsof -i :8765
# Kill it (replace PID with actual process ID)
kill -9 <PID>
```

**Import errors for older websockets versions** require updating your imports. If you're using websockets version 14.x or older, change:

```python
# Old version (websockets < 15.0)
import websockets

# New version (websockets >= 15.0)
from websockets.asyncio.server import serve
```

**Missing event loop persistence** causes the server to exit immediately. Ensure your main function includes:

```python
async with serve(handler, "localhost", 8765) as server:
    await server.serve_forever()  # This line is critical
```

## Fixing the JSON parsing error in SmartBaseLearning.tsx

The "Unexpected token ']'" error at line 139 indicates malformed JSON from the server. Add robust error handling in your React component:

```typescript
// In SmartBaseLearning.tsx around line 139
socket.onmessage = (event) => {
    try {
        // Log raw data for debugging
        console.log('Raw WebSocket data:', event.data);
        
        // Check for empty messages
        if (!event.data || event.data.trim() === '') {
            console.warn('Received empty message');
            return;
        }
        
        // Parse JSON with error recovery
        const data = JSON.parse(event.data);
        
        // Handle the parsed data
        // ... your existing logic here
        
    } catch (error) {
        console.error('JSON parse error:', error);
        console.error('Problematic data:', event.data);
        
        // Check for common issues
        if (event.data.includes('\0')) {
            console.warn('Message contains null characters');
        }
        if (event.data.endsWith(',]') || event.data.endsWith(',}')) {
            console.warn('Trailing comma detected in JSON');
        }
        
        // Optionally show user-friendly error
        // setError('Communication error with server');
    }
};
```

## Frontend connection configuration in App.tsx

Update your WebSocket connection in App.tsx (line 119) with retry logic and better error handling:

```typescript
// App.tsx around line 119
const connectWebSocket = () => {
    const ws = new WebSocket('ws://localhost:8765');
    
    ws.onopen = () => {
        console.log('WebSocket connected successfully');
        setConnectionStatus('connected');
    };
    
    ws.onerror = (error) => {
        console.error('WebSocket connection failed:', error);
        console.log('Attempting reconnection in 3 seconds...');
        
        // Retry connection after delay
        setTimeout(() => {
            if (ws.readyState === WebSocket.CLOSED) {
                connectWebSocket();
            }
        }, 3000);
    };
    
    ws.onclose = (event) => {
        console.log(`WebSocket closed: Code ${event.code}, Reason: ${event.reason}`);
        setConnectionStatus('disconnected');
    };
    
    return ws;
};
```

## Quick verification checklist

After implementing these fixes, verify your setup:

1. **Server starts without errors**: You should see "WebSocket server started on ws://localhost:8765" in the console
2. **Port is accessible**: Run `curl http://localhost:8765` - you should get an upgrade required response
3. **Frontend connects**: Browser console should show "WebSocket connected successfully"
4. **JSON communication works**: Messages should parse without errors in the browser console

## Testing the complete connection

Create a simple test client to verify server functionality:

```python
# test_websocket.py
import asyncio
import json
import websockets

async def test():
    uri = "ws://localhost:8765"
    async with websockets.connect(uri) as websocket:
        test_msg = {"test": "hello", "timestamp": "2025-09-19"}
        await websocket.send(json.dumps(test_msg))
        response = await websocket.recv()
        print(f"Server response: {json.loads(response)}")

asyncio.run(test())
```

Run this while your server is active. If it works, the issue is in the frontend configuration. If it fails, the problem is server-side.

## Conclusion

The WebSocket connection failure typically stems from either the Python server not starting properly due to missing dependencies or syntax errors, or from port conflicts. The JSON parsing error suggests the server is sending malformed data, possibly with trailing commas or incomplete JSON structures. By adding comprehensive error handling and logging to both the server and client, you can identify the exact failure point and apply the appropriate fix from the solutions provided above.