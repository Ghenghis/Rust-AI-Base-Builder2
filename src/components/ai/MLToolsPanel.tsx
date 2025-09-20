import React, { useState, useEffect } from 'react';
import './ai-assistant.css';

interface MLModel {
  name: string;
  type: string;
  status: 'ready' | 'training' | 'error';
  accuracy?: number;
}

interface MLToolsPanelProps {
  websocketConnection?: WebSocket;
}

export const MLToolsPanel: React.FC<MLToolsPanelProps> = ({ websocketConnection: propWs }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [models, setModels] = useState<MLModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [lastError, setLastError] = useState('');
  
  // WebSocket connection
  useEffect(() => {
    console.log('[MLToolsPanel] Initializing WebSocket...');
    
    const connectWebSocket = () => {
      try {
        const websocket = new WebSocket('ws://localhost:8765');
        
        websocket.onopen = () => {
          console.log('[MLToolsPanel] ✅ WebSocket connected');
          setIsConnected(true);
          setWs(websocket);
          setLastError('');
          
          // Request models list
          websocket.send(JSON.stringify({ type: 'get_models' }));
        };
        
        websocket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('[MLToolsPanel] Received:', data.type, data);
            
            switch(data.type) {
              case 'models_list':
                if (data.success && data.models) {
                  setModels(data.models);
                  console.log('[MLToolsPanel] Models loaded:', data.models.length);
                }
                break;
                
              case 'training_started':
                if (data.success) {
                  setIsTraining(true);
                  startTrainingAnimation();
                }
                break;
                
              case 'training_complete':
                setIsTraining(false);
                setTrainingProgress(100);
                // Refresh models
                websocket.send(JSON.stringify({ type: 'get_models' }));
                break;
                
              case 'error':
                console.error('[MLToolsPanel] Error:', data.error);
                setLastError(data.error);
                setIsTraining(false);
                break;
            }
          } catch (error) {
            console.error('[MLToolsPanel] Parse error:', error);
          }
        };
        
        websocket.onerror = (error) => {
          console.error('[MLToolsPanel] WebSocket error:', error);
          setLastError('Connection error');
        };
        
        websocket.onclose = () => {
          console.log('[MLToolsPanel] WebSocket disconnected');
          setIsConnected(false);
          setWs(null);
          setTimeout(connectWebSocket, 3000);
        };
        
      } catch (error) {
        console.error('[MLToolsPanel] Failed to connect:', error);
        setTimeout(connectWebSocket, 5000);
      }
    };
    
    if (!propWs) {
      connectWebSocket();
    } else {
      setWs(propWs);
      setIsConnected(true);
    }
    
    return () => {
      if (ws && !propWs) {
        ws.close();
      }
    };
  }, [propWs]);
  
  const startTrainingAnimation = () => {
    setTrainingProgress(0);
    const interval = setInterval(() => {
      setTrainingProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 5;
      });
    }, 500);
  };
  
  const createModel = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[MLToolsPanel] Creating new model...');
    
    // Add placeholder model
    const newModel: MLModel = {
      name: `Model_${models.length + 1}`,
      type: 'neural_network',
      status: 'training',
      accuracy: 0
    };
    
    setModels([...models, newModel]);
    setIsTraining(true);
    startTrainingAnimation();
    
    // Send to server
    ws.send(JSON.stringify({
      type: 'train_model',
      data: { model_name: newModel.name }
    }));
    
    // Simulate completion
    setTimeout(() => {
      setIsTraining(false);
      setTrainingProgress(100);
      setModels(prev => prev.map(m => 
        m.name === newModel.name 
          ? { ...m, status: 'ready', accuracy: 0.85 + Math.random() * 0.1 }
          : m
      ));
    }, 5000);
  };
  
  const refreshModels = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[MLToolsPanel] Refreshing models...');
    ws.send(JSON.stringify({ type: 'refresh_models' }));
  };
  
  const runExperiment = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN || !selectedModel) {
      setLastError(selectedModel ? 'Not connected' : 'Select a model first');
      return;
    }
    
    console.log('[MLToolsPanel] Running experiment with:', selectedModel);
    ws.send(JSON.stringify({
      type: 'run_experiment',
      data: { model: selectedModel }
    }));
  };
  
  if (isMinimized) {
    return (
      <div 
        className="ai-assistant-minimized" 
        style={{ top: '50vh', right: '21vw', cursor: 'pointer' }}
        onClick={() => setIsMinimized(false)}
      >
        🔧 ML Tools
        {models.length > 0 && <div className="suggestion-count">{models.length}</div>}
        {!isConnected && <span style={{ color: 'red', fontSize: '10px' }}> ●</span>}
      </div>
    );
  }
  
  return (
    <div 
      className="ai-assistant-panel"
      style={{ 
        top: '50vh', 
        right: '21vw',
        width: '20vw',
        height: '35vh'
      }}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-title">
          🔧 ML Tools
          <span style={{ 
            fontSize: '10px',
            marginLeft: '5px',
            color: isConnected ? '#4CAF50' : '#f44336'
          }}>
            ● {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <div className="ai-controls">
          <button className="ai-btn-small" onClick={() => setIsMinimized(true)}>−</button>
        </div>
      </div>
      
      {/* Models Section */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>
            📦 Models ({models.length})
          </div>
          <button 
            className="ai-btn-small"
            onClick={refreshModels}
            disabled={!isConnected}
            style={{ padding: '2px 6px', fontSize: '10px' }}
          >
            🔄
          </button>
        </div>
      </div>
      
      {/* Models List */}
      <div style={{ padding: '8px 12px', maxHeight: '120px', overflowY: 'auto', borderBottom: '1px solid black' }}>
        {models.length === 0 ? (
          <div style={{ fontSize: '11px', color: '#666', textAlign: 'center', padding: '10px' }}>
            No models loaded. Click "Create Model" to start.
          </div>
        ) : (
          models.map((model, index) => (
            <div 
              key={index}
              style={{ 
                padding: '4px',
                marginBottom: '4px',
                backgroundColor: selectedModel === model.name ? '#e0f2f1' : '#f5f5f5',
                border: '1px solid #ddd',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
              onClick={() => setSelectedModel(model.name)}
            >
              <div style={{ fontSize: '11px', fontWeight: 'bold' }}>
                {model.name}
              </div>
              <div style={{ fontSize: '10px', color: '#666' }}>
                Type: {model.type}
              </div>
              <div style={{ fontSize: '10px' }}>
                Status: <span style={{ 
                  color: model.status === 'ready' ? '#4CAF50' : 
                         model.status === 'training' ? '#ff9800' : '#f44336'
                }}>
                  {model.status}
                </span>
                {model.accuracy && model.accuracy > 0 && (
                  <span style={{ marginLeft: '5px' }}>
                    Accuracy: {(model.accuracy * 100).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Training Progress */}
      {isTraining && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
          <div style={{ fontSize: '11px', marginBottom: '4px' }}>
            🎯 Training... {trainingProgress}%
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${trainingProgress}%`, backgroundColor: '#ff9800' }} 
            />
          </div>
        </div>
      )}
      
      {/* Error Display */}
      {lastError && (
        <div style={{ padding: '8px 12px', background: '#ffebee', borderBottom: '1px solid #f44336' }}>
          <div style={{ fontSize: '10px', color: '#c62828' }}>
            ⚠️ {lastError}
          </div>
        </div>
      )}
      
      {/* Actions */}
      <div style={{ padding: '8px 12px' }}>
        <button 
          className="ai-btn-action"
          onClick={createModel}
          disabled={!isConnected || isTraining}
          style={{ width: '100%', marginBottom: '5px' }}
        >
          ➕ Create Model
        </button>
        <button 
          className="ai-btn-action"
          onClick={refreshModels}
          disabled={!isConnected}
          style={{ width: '100%', marginBottom: '5px' }}
        >
          🔄 Refresh Models
        </button>
        <button 
          className="ai-btn-action"
          onClick={runExperiment}
          disabled={!isConnected || !selectedModel || isTraining}
          style={{ width: '100%' }}
        >
          🧪 Run Experiment
        </button>
      </div>
    </div>
  );
};