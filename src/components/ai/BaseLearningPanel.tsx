import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../Store';
import './ai-assistant.css';

interface BaseLearningPanelProps {
  websocketConnection?: WebSocket;
}

interface LearnedBase {
  name: string;
  timestamp: string;
  structures: any[];
  defense_score?: number;
  metrics?: {
    walls: number;
    foundations: number;
    doors: number;
    roofs: number;
  };
}

export const BaseLearningPanel: React.FC<BaseLearningPanelProps> = ({ websocketConnection: propWs }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loadedBases, setLoadedBases] = useState<LearnedBase[]>(() => {
    // Load from localStorage on init
    const saved = localStorage.getItem('baseLearningPanelBases');
    return saved ? JSON.parse(saved) : [];
  });
  const [learningProgress, setLearningProgress] = useState(0);
  const [isLearning, setIsLearning] = useState(false);
  const [basesProcessed, setBasesProcessed] = useState(() => {
    const saved = localStorage.getItem('basesProcessedCount');
    return saved ? parseInt(saved) : 0;
  });
  const [patternsLearned, setPatternsLearned] = useState(() => {
    const saved = localStorage.getItem('patternsLearnedCount');
    return saved ? parseInt(saved) : 0;
  });
  const [innovationsCreated, setInnovationsCreated] = useState(0);
  const [lastError, setLastError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray?.canvas_models_array || []);
  
  // WebSocket connection
  useEffect(() => {
    console.log('[BaseLearningPanel] Initializing WebSocket connection...');
    
    const connectWebSocket = () => {
      try {
        const websocket = new WebSocket('ws://localhost:8765');
        
        websocket.onopen = () => {
          console.log('[BaseLearningPanel] ✅ WebSocket connected');
          setIsConnected(true);
          setWs(websocket);
          setLastError('');
          
          // Send initial ping
          websocket.send(JSON.stringify({ type: 'ping' }));
          
          // Request current stats
          websocket.send(JSON.stringify({ type: 'get_learning_stats' }));
        };
        
        websocket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('[BaseLearningPanel] Received:', data.type, data);
            
            switch(data.type) {
              case 'pong':
                console.log('[BaseLearningPanel] Server alive');
                break;
                
              case 'base_analysis':
                if (data.success && data.analysis) {
                  handleBaseAnalysisResponse(data);
                }
                break;
                
              case 'pattern_learned':
                if (data.success) {
                  const newCount = patternsLearned + 1;
                  setPatternsLearned(newCount);
                  localStorage.setItem('patternsLearnedCount', newCount.toString());
                  console.log('[BaseLearningPanel] Pattern learned, total:', newCount);
                }
                break;
                
              case 'learning_stats':
                if (data.bases_learned) {
                  setBasesProcessed(data.bases_learned);
                  localStorage.setItem('basesProcessedCount', data.bases_learned.toString());
                }
                if (data.patterns_learned) {
                  setPatternsLearned(data.patterns_learned);
                  localStorage.setItem('patternsLearnedCount', data.patterns_learned.toString());
                }
                break;
                
              case 'error':
                console.error('[BaseLearningPanel] Server error:', data.error);
                setLastError(data.error);
                break;
            }
          } catch (error) {
            console.error('[BaseLearningPanel] Message parse error:', error);
          }
        };
        
        websocket.onerror = (error) => {
          console.error('[BaseLearningPanel] WebSocket error:', error);
          setLastError('Connection error');
        };
        
        websocket.onclose = () => {
          console.log('[BaseLearningPanel] WebSocket disconnected');
          setIsConnected(false);
          setWs(null);
          
          // Reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000);
        };
        
      } catch (error) {
        console.error('[BaseLearningPanel] Failed to create WebSocket:', error);
        setLastError('Failed to connect');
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
  
  const handleBaseAnalysisResponse = (data: any) => {
    console.log('[BaseLearningPanel] Processing base analysis:', data);
    
    const analysis = data.analysis;
    const newBase: LearnedBase = {
      name: analysis.summary || `Base #${loadedBases.length + 1}`,
      timestamp: new Date().toLocaleTimeString(),
      structures: [],
      defense_score: analysis.defense_score || 0,
      metrics: analysis.metrics
    };
    
    // Update bases list
    const updatedBases = [newBase, ...loadedBases].slice(0, 10);
    setLoadedBases(updatedBases);
    localStorage.setItem('baseLearningPanelBases', JSON.stringify(updatedBases));
    
    // Update counters
    const newProcessedCount = basesProcessed + 1;
    setBasesProcessed(newProcessedCount);
    localStorage.setItem('basesProcessedCount', newProcessedCount.toString());
    
    // Complete progress
    setLearningProgress(100);
    setTimeout(() => {
      setIsLearning(false);
      setLearningProgress(0);
    }, 1000);
    
    console.log('[BaseLearningPanel] Base learned. Total:', newProcessedCount);
  };
  
  const sendMessage = (type: string, data: any = {}) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn('[BaseLearningPanel] WebSocket not ready');
      setLastError('Not connected');
      return false;
    }
    
    const message = { type, data, timestamp: Date.now() };
    console.log('[BaseLearningPanel] Sending:', type, data);
    ws.send(JSON.stringify(message));
    return true;
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    console.log('[BaseLearningPanel] Loading file:', file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const baseData = JSON.parse(e.target?.result as string);
        console.log('[BaseLearningPanel] Parsed base data:', baseData);
        loadBaseForLearning(baseData);
      } catch (error) {
        console.error('[BaseLearningPanel] Failed to parse base file:', error);
        setLastError('Invalid file format');
      }
    };
    reader.readAsText(file);
  };
  
  const loadBaseForLearning = (baseData: any) => {
    if (!isConnected) {
      setLastError('Not connected to server');
      return;
    }
    
    setIsLearning(true);
    setLearningProgress(0);
    setLastError('');
    
    console.log('[BaseLearningPanel] Starting learning process...');
    
    // Animate progress
    const interval = setInterval(() => {
      setLearningProgress(prev => {
        if (prev >= 80) {
          clearInterval(interval);
          return 80;
        }
        return prev + 10;
      });
    }, 300);
    
    // Send base data to AI for learning
    const success = sendMessage('analyze_base', {
      baseData: {
        name: baseData.name || 'Loaded Base',
        structures: baseData.structures || canvasModels,
        metadata: baseData.metadata || {}
      }
    });
    
    if (success) {
      // Also learn the pattern
      sendMessage('learn_pattern', {
        pattern: 'loaded_base',
        structures: baseData.structures || canvasModels
      });
    } else {
      clearInterval(interval);
      setIsLearning(false);
      setLearningProgress(0);
    }
  };
  
  const analyzeCurrentBase = () => {
    if (!isConnected) {
      setLastError('Not connected to server');
      console.error('[BaseLearningPanel] Cannot analyze - not connected');
      return;
    }
    
    if (canvasModels.length === 0) {
      setLastError('No structures to analyze');
      console.warn('[BaseLearningPanel] No structures in canvas');
      return;
    }
    
    console.log('[BaseLearningPanel] Analyzing current base with', canvasModels.length, 'structures');
    
    const baseData = {
      name: `Base_${new Date().toLocaleTimeString()}`,
      structures: canvasModels.map((model: any, index: number) => ({
        type: model.type || model.name || `structure_${index}`,
        position: model.position || [0, 0, 0],
        rotation: model.rotation || [0, 0, 0]
      })),
      metadata: { analyzed_at: new Date().toISOString() }
    };
    
    loadBaseForLearning(baseData);
  };
  
  const refreshLearningData = () => {
    console.log('[BaseLearningPanel] Refreshing learning data...');
    
    // Clear all stored data
    setLoadedBases([]);
    setBasesProcessed(0);
    setPatternsLearned(0);
    setInnovationsCreated(0);
    
    // Clear localStorage
    localStorage.removeItem('baseLearningPanelBases');
    localStorage.removeItem('basesProcessedCount');
    localStorage.removeItem('patternsLearnedCount');
    
    console.log('[BaseLearningPanel] Data cleared');
  };
  
  if (isMinimized) {
    return (
      <div 
        className="ai-assistant-minimized" 
        style={{ top: '20vh', right: '22vw', cursor: 'pointer' }}
        onClick={() => setIsMinimized(false)}
      >
        📚 Base Learning
        {isLearning && <div className="suggestion-count">Learning...</div>}
        {!isConnected && <span style={{ color: 'red', fontSize: '10px' }}> ●</span>}
      </div>
    );
  }
  
  return (
    <div 
      className="ai-assistant-panel"
      style={{ 
        top: '20vh', 
        right: '22vw',
        width: '18vw',
        height: '45vh'
      }}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-title">
          📚 Base Learning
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
      
      {/* Statistics Section */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black', background: '#f5f5f5' }}>
        <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '4px' }}>
          📊 Learning Statistics
        </div>
        <div style={{ fontSize: '10px', color: '#333' }}>
          Bases Processed: <strong>{basesProcessed}</strong>
        </div>
        <div style={{ fontSize: '10px', color: '#333' }}>
          Patterns Learned: <strong>{patternsLearned}</strong>
        </div>
        <div style={{ fontSize: '10px', color: '#333' }}>
          Innovations Created: <strong>{innovationsCreated}</strong>
        </div>
      </div>
      
      {/* File Upload */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
        />
        <button 
          className="ai-btn-action"
          onClick={() => fileInputRef.current?.click()}
          disabled={!isConnected}
        >
          📁 Load Base JSON
        </button>
      </div>
      
      {/* Current Base Analysis */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <button 
          className="ai-btn-action"
          onClick={analyzeCurrentBase}
          disabled={canvasModels.length === 0 || !isConnected || isLearning}
        >
          🔍 Analyze Current
        </button>
        <div style={{ fontSize: '10px', marginTop: '4px', color: '#666' }}>
          Structures in scene: {canvasModels.length}
        </div>
      </div>
      
      {/* Learning Progress */}
      {isLearning && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
          <div style={{ fontSize: '11px', marginBottom: '4px' }}>
            🧠 Learning from base... {learningProgress}%
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${learningProgress}%`, backgroundColor: '#4CAF50' }} 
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
      
      {/* Loaded Bases */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div className="suggestions-header">
          📋 Learned Bases ({loadedBases.length})
        </div>
        <div className="suggestions-list" style={{ maxHeight: '150px', overflowY: 'auto' }}>
          {loadedBases.length === 0 ? (
            <div style={{ padding: '10px', fontSize: '11px', color: '#666', textAlign: 'center' }}>
              No bases analyzed yet. Click "Analyze Current" to start.
            </div>
          ) : (
            loadedBases.map((base, index) => (
              <div key={index} className="suggestion-item">
                <div className="suggestion-header">
                  <span className="suggestion-type">{base.name}</span>
                </div>
                <div className="suggestion-content">
                  <div style={{ fontSize: '10px', color: '#666' }}>
                    Defense: {base.defense_score || 0}/100
                  </div>
                  {base.metrics && (
                    <div style={{ fontSize: '9px', color: '#999' }}>
                      W:{base.metrics.walls} F:{base.metrics.foundations} D:{base.metrics.doors}
                    </div>
                  )}
                  <div style={{ fontSize: '9px', color: '#999' }}>
                    {base.timestamp}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Refresh Button */}
      <div style={{ padding: '8px 12px', borderTop: '1px solid black' }}>
        <button 
          className="ai-btn-action"
          onClick={refreshLearningData}
          style={{ width: '100%' }}
        >
          🔄 Refresh Learning Data
        </button>
      </div>
    </div>
  );
};