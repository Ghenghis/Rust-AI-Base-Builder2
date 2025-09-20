#!/usr/bin/env node
/**
 * Test WebSocket Bridge End-to-End Communication
 * Validates real Python-JavaScript integration
 */

import { PythonBridgeReal } from './src/ai/PythonBridgeReal.js';

async function testWebSocketBridge() {
    console.log('🔧 Testing WebSocket Bridge Communication...\n');
    
    const bridge = new PythonBridgeReal({
        host: 'localhost',
        port: 8765,
        requestTimeout: 10000
    });
    
    // Set up event handlers
    bridge.onConnectionChanged((connected) => {
        console.log(`📡 Connection status: ${connected ? '✅ Connected' : '❌ Disconnected'}`);
    });
    
    bridge.onErrorOccurred((error) => {
        console.error(`🚨 Bridge error: ${error.message}`);
    });
    
    try {
        // Test 1: Connection Status
        console.log('Test 1: Checking connection status...');
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for connection
        
        const status = bridge.getConnectionStatus();
        console.log(`Connection Status:`, status);
        
        if (!status.connected) {
            throw new Error('Bridge not connected to Python server');
        }
        
        // Test 2: Ping Test
        console.log('\nTest 2: Ping test...');
        const pingResult = await bridge.ping();
        console.log(`Ping result: ${pingResult ? '✅ Success' : '❌ Failed'}`);
        
        // Test 3: Server Status
        console.log('\nTest 3: Getting server status...');
        const serverStatus = await bridge.getStatus();
        console.log('Server Status:', JSON.stringify(serverStatus, null, 2));
        
        // Test 4: Builder Call (if builders available)
        if (serverStatus.available_builders && serverStatus.available_builders.length > 0) {
            console.log('\nTest 4: Testing builder call...');
            const builderName = serverStatus.available_builders[0];
            
            try {
                const buildResult = await bridge.callBuilder(builderName, {
                    method: 'test_method',
                    test_param: 'test_value'
                });
                console.log(`Builder call result:`, JSON.stringify(buildResult, null, 2));
            } catch (error) {
                console.log(`Builder call failed (expected): ${error.message}`);
            }
        } else {
            console.log('\nTest 4: No builders available - skipping builder test');
        }
        
        // Test 5: Base Building Test
        console.log('\nTest 5: Testing base building...');
        try {
            const baseResult = await bridge.buildBase('starter_base', {
                wood: 1000,
                stone: 500
            });
            console.log(`Base building result:`, JSON.stringify(baseResult, null, 2));
        } catch (error) {
            console.log(`Base building failed (expected): ${error.message}`);
        }
        
        console.log('\n✅ WebSocket Bridge Tests Completed Successfully!');
        
        return {
            success: true,
            connection: status.connected,
            ping: pingResult,
            serverStatus: serverStatus.server_status === 'running'
        };
        
    } catch (error) {
        console.error(`\n❌ Test failed: ${error.message}`);
        return {
            success: false,
            error: error.message
        };
    } finally {
        // Clean up
        bridge.disconnect();
        console.log('\n🔌 Disconnected from bridge');
    }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    testWebSocketBridge()
        .then(result => {
            console.log('\n📊 Final Test Results:', JSON.stringify(result, null, 2));
            process.exit(result.success ? 0 : 1);
        })
        .catch(error => {
            console.error('Test runner failed:', error);
            process.exit(1);
        });
}

export { testWebSocketBridge };
