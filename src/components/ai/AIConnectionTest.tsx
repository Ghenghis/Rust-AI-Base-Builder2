import React, { useState, useEffect } from 'react';

interface AIConnectionTestProps {
  websocketConnection?: WebSocket;
}

export const AIConnectionTest: React.FC<AIConnectionTestProps> = ({ websocketConnection }) => {
  const [connectionStatus, setConnectionStatus] = useState<string>('Checking...');
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const results: string[] = [];
    
    // Test 1: WebSocket Connection
    if (websocketConnection) {
      if (websocketConnection.readyState === WebSocket.OPEN) {
        results.push('✅ WebSocket: Connected');
        setConnectionStatus('Connected');
      } else if (websocketConnection.readyState === WebSocket.CONNECTING) {
        results.push('⏳ WebSocket: Connecting...');
        setConnectionStatus('Connecting');
      } else {
        results.push('❌ WebSocket: Disconnected');
        setConnectionStatus('Disconnected');
      }
    } else {
      results.push('❌ WebSocket: No connection object');
      setConnectionStatus('No Connection');
    }

    // Test 2: Server Ping
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      try {
        websocketConnection.send(JSON.stringify({
          type: 'ping',
          timestamp: Date.now()
        }));
        results.push('📤 Ping: Sent to server');
      } catch (error) {
        results.push('❌ Ping: Failed to send');
      }
    }

    setTestResults(results);
  }, [websocketConnection]);

  const testAIFeature = () => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      const testMessage = {
        type: 'analyze-current',
        data: {
          base: 'test-base',
          structures: ['foundation', 'wall', 'door']
        },
        timestamp: Date.now()
      };

      websocketConnection.send(JSON.stringify(testMessage));
      setTestResults(prev => [...prev, '📤 Test AI Request: Sent analyze-current']);
    } else {
      setTestResults(prev => [...prev, '❌ Test AI Request: No connection']);
    }
  };

  if (!isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 10,
      left: 10,
      background: 'rgba(0, 0, 0, 0.9)',
      color: 'white',
      padding: '15px',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: 10000,
      maxWidth: '400px',
      border: '2px solid #00ff00'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h3 style={{ margin: 0, color: '#00ff00' }}>🔧 AI Connection Test</h3>
        <button 
          onClick={() => setIsVisible(false)}
          style={{ 
            background: 'red', 
            color: 'white', 
            border: 'none', 
            borderRadius: '3px',
            cursor: 'pointer',
            padding: '2px 6px'
          }}
        >
          ✕
        </button>
      </div>
      
      <div style={{ marginBottom: '10px' }}>
        <strong>Status: </strong>
        <span style={{ 
          color: connectionStatus === 'Connected' ? '#00ff00' : 
                connectionStatus === 'Connecting' ? '#ffff00' : '#ff0000' 
        }}>
          {connectionStatus}
        </span>
      </div>

      <div style={{ marginBottom: '10px' }}>
        <strong>Test Results:</strong>
        <div style={{ maxHeight: '150px', overflowY: 'auto', marginTop: '5px' }}>
          {testResults.map((result, index) => (
            <div key={index} style={{ marginBottom: '3px' }}>
              {result}
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={testAIFeature}
        style={{
          background: '#0066cc',
          color: 'white',
          border: 'none',
          padding: '8px 12px',
          borderRadius: '4px',
          cursor: 'pointer',
          marginRight: '10px'
        }}
      >
        🧠 Test AI Feature
      </button>

      <button 
        onClick={() => window.location.reload()}
        style={{
          background: '#cc6600',
          color: 'white',
          border: 'none',
          padding: '8px 12px',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        🔄 Reload Page
      </button>

      <div style={{ marginTop: '10px', fontSize: '10px', color: '#888' }}>
        This diagnostic will help identify why AI features aren't working.
        Check browser console (F12) for additional error messages.
      </div>
    </div>
  );
};
