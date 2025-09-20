import React, { useState, useEffect } from 'react';

export const WorkingAIPanel: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [websocket, setWebsocket] = useState<WebSocket | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Connect to WebSocket
    const connectWebSocket = () => {
      try {
        const ws = new WebSocket('ws://localhost:8765');
        
        ws.onopen = () => {
          console.log('🧠 AI Panel Connected to WebSocket');
          setIsConnected(true);
          setWebsocket(ws);
          setAiResponse('✅ Connected to AI Server');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('🧠 AI Response:', data);
            
            if (data.type === 'analyze-currentResponse') {
              setAiResponse(`🎯 AI Analysis: ${JSON.stringify(data.data, null, 2)}`);
            } else if (data.type === 'pong') {
              setAiResponse('🏓 Server responded to ping');
            } else {
              setAiResponse(`📨 Received: ${data.type}`);
            }
          } catch (e) {
            setAiResponse(`📨 Raw message: ${event.data}`);
          }
        };

        ws.onclose = () => {
          console.log('🔌 AI WebSocket disconnected');
          setIsConnected(false);
          setAiResponse('❌ Disconnected from AI Server');
          // Try to reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000);
        };

        ws.onerror = (error) => {
          console.error('🚨 AI WebSocket error:', error);
          setAiResponse('❌ WebSocket connection error');
        };

      } catch (error) {
        console.error('🚨 Failed to create WebSocket:', error);
        setAiResponse('❌ Failed to connect to AI Server');
      }
    };

    connectWebSocket();

    return () => {
      if (websocket) {
        websocket.close();
      }
    };
  }, []);

  const testAIAnalysis = () => {
    if (websocket && isConnected) {
      const message = {
        type: 'analyze-current',
        data: {
          base: 'test-base',
          structures: ['foundation', 'wall', 'door'],
          timestamp: Date.now()
        }
      };
      
      websocket.send(JSON.stringify(message));
      setAiResponse('📤 Sent AI analysis request...');
      console.log('📤 Sent AI message:', message);
    } else {
      setAiResponse('❌ Not connected to AI server');
    }
  };

  const testPing = () => {
    if (websocket && isConnected) {
      websocket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      setAiResponse('📤 Sent ping to server...');
    } else {
      setAiResponse('❌ Not connected to AI server');
    }
  };

  const testMLPrediction = () => {
    if (websocket && isConnected) {
      const message = {
        type: 'ml-predict',
        data: {
          model: 'defense',
          input: [1, 2, 3, 4, 5],
          timestamp: Date.now()
        }
      };
      
      websocket.send(JSON.stringify(message));
      setAiResponse('📤 Sent ML prediction request...');
      console.log('📤 Sent ML message:', message);
    } else {
      setAiResponse('❌ Not connected to AI server');
    }
  };

  if (!isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 10,
      right: 10,
      width: '350px',
      background: 'rgba(0, 0, 0, 0.95)',
      color: 'white',
      padding: '15px',
      borderRadius: '8px',
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      zIndex: 10000,
      border: `3px solid ${isConnected ? '#00ff00' : '#ff0000'}`,
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '15px',
        borderBottom: '1px solid #333',
        paddingBottom: '10px'
      }}>
        <h3 style={{ 
          margin: 0, 
          color: isConnected ? '#00ff00' : '#ff0000',
          fontSize: '16px'
        }}>
          🧠 WORKING AI PANEL
        </h3>
        <button 
          onClick={() => setIsVisible(false)}
          style={{ 
            background: '#ff4444', 
            color: 'white', 
            border: 'none', 
            borderRadius: '3px',
            cursor: 'pointer',
            padding: '4px 8px',
            fontSize: '12px'
          }}
        >
          ✕
        </button>
      </div>

      {/* Connection Status */}
      <div style={{ marginBottom: '15px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '8px' 
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: isConnected ? '#00ff00' : '#ff0000',
            marginRight: '8px'
          }}></div>
          <strong>Status: {isConnected ? 'CONNECTED' : 'DISCONNECTED'}</strong>
        </div>
        <div style={{ fontSize: '12px', color: '#ccc' }}>
          WebSocket: ws://localhost:8765
        </div>
      </div>

      {/* Test Buttons */}
      <div style={{ marginBottom: '15px' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '8px',
          marginBottom: '8px'
        }}>
          <button 
            onClick={testPing}
            disabled={!isConnected}
            style={{
              background: isConnected ? '#0066cc' : '#666',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '4px',
              cursor: isConnected ? 'pointer' : 'not-allowed',
              fontSize: '12px'
            }}
          >
            🏓 Ping Test
          </button>

          <button 
            onClick={testAIAnalysis}
            disabled={!isConnected}
            style={{
              background: isConnected ? '#cc6600' : '#666',
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '4px',
              cursor: isConnected ? 'pointer' : 'not-allowed',
              fontSize: '12px'
            }}
          >
            🎯 AI Analysis
          </button>
        </div>

        <button 
          onClick={testMLPrediction}
          disabled={!isConnected}
          style={{
            background: isConnected ? '#9900cc' : '#666',
            color: 'white',
            border: 'none',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: isConnected ? 'pointer' : 'not-allowed',
            fontSize: '12px',
            width: '100%'
          }}
        >
          🤖 ML Prediction Test
        </button>
      </div>

      {/* Response Area */}
      <div style={{ 
        background: '#1a1a1a',
        padding: '10px',
        borderRadius: '4px',
        border: '1px solid #333',
        minHeight: '100px',
        maxHeight: '200px',
        overflowY: 'auto'
      }}>
        <div style={{ fontSize: '12px', color: '#888', marginBottom: '5px' }}>
          AI Response:
        </div>
        <pre style={{ 
          margin: 0, 
          fontSize: '11px', 
          color: '#fff',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        }}>
          {aiResponse || 'Waiting for AI response...'}
        </pre>
      </div>

      {/* Instructions */}
      <div style={{ 
        marginTop: '10px', 
        fontSize: '10px', 
        color: '#888',
        borderTop: '1px solid #333',
        paddingTop: '8px'
      }}>
        This panel tests REAL AI connections. If you see responses, AI is working!
      </div>
    </div>
  );
};
