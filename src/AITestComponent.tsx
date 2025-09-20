import React, { useEffect } from 'react';
import { SmartBaseLearning } from './components/ai/SmartBaseLearning';
import { SmartAIAssistant } from './components/ai/SmartAIAssistant';
import { MLToolsPanel } from './components/ai/MLToolsPanel';

// Test component to verify AI panels work
export const AITestComponent: React.FC = () => {
  useEffect(() => {
    console.log('🚀 AI Test Component mounted');
    console.log('📡 Attempting WebSocket connection to ws://localhost:8765');
    
    // Test WebSocket directly
    try {
      const ws = new WebSocket('ws://localhost:8765');
      
      ws.onopen = () => {
        console.log('✅ WebSocket connected successfully!');
        ws.send(JSON.stringify({ type: 'ping' }));
      };
      
      ws.onmessage = (event) => {
        console.log('📨 Received:', event.data);
      };
      
      ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('🔌 WebSocket closed');
      };
      
      return () => ws.close();
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }, []);
  
  return (
    <div style={{
      position: 'fixed',
      right: 10,
      top: 10,
      zIndex: 9999,
      backgroundColor: 'rgba(0,0,0,0.8)',
      padding: '10px',
      borderRadius: '8px',
      color: 'white'
    }}>
      <h3 style={{ margin: 0, marginBottom: '10px' }}>AI Panels Test</h3>
      <SmartBaseLearning />
      <div style={{ marginTop: '10px' }}>
        <button 
          onClick={() => {
            const ws = new WebSocket('ws://localhost:8765');
            ws.onopen = () => {
              ws.send(JSON.stringify({
                type: 'get_ai_suggestions',
                data: { context: 'building' }
              }));
              console.log('📤 Sent test message');
            };
          }}
          style={{
            padding: '10px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Test AI Connection
        </button>
      </div>
    </div>
  );
};

// Instructions to add to App.tsx:
/*
ADD THIS TO YOUR App.tsx:

1. At the top of App.tsx, add these imports:

import { SmartBaseLearning } from './components/ai/SmartBaseLearning';
import { SmartAIAssistant } from './components/ai/SmartAIAssistant';
import { MLToolsPanel } from './components/ai/MLToolsPanel';

2. Inside your App component's return statement, add:

{/* AI Panels */}
<SmartBaseLearning />
<SmartAIAssistant />
<MLToolsPanel />

OR for testing, add:

import { AITestComponent } from './AITestComponent';
<AITestComponent />

*/