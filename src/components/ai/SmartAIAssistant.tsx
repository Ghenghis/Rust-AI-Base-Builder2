import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../Store';
import './ai-assistant.css';

interface AISuggestion {
  id: string;
  type: 'building' | 'defense' | 'optimization';
  content: string;
  confidence: number;
}

interface SmartAIAssistantProps {
  websocketConnection?: WebSocket;
}

export const SmartAIAssistant: React.FC<SmartAIAssistantProps> = ({ websocketConnection: propWs }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [confidence, setConfidence] = useState(0);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [activeMode, setActiveMode] = useState<'Collaborative' | 'Teaching' | 'Background' | 'Autopilot' | 'Learning'>('Learning');
  const [lastError, setLastError] = useState('');
  const [stats, setStats] = useState({
    suggestionsGenerated: 0,
    suggestionsApplied: 0,
    learningProgress: 0
  });
  
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray?.canvas_models_array || []);
  
  // WebSocket connection with full logging
  useEffect(() => {
    console.log('[SmartAIAssistant] Initializing WebSocket connection...');
    
    const connectWebSocket = () => {
      try {
        const websocket = new WebSocket('ws://localhost:8765');
        
        websocket.onopen = () => {
          console.log('[SmartAIAssistant] ✅ WebSocket connected');
          setIsConnected(true);
          setConnectionStatus('Connected');
          setWs(websocket);
          setLastError('');
          setConfidence(90); // Set high confidence when connected
          
          // Send initial ping
          websocket.send(JSON.stringify({ type: 'ping' }));
          
          // Request initial AI suggestions
          requestAISuggestions(websocket, 'building');
        };
        
        websocket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('[SmartAIAssistant] Received:', data.type, data);
            
            switch(data.type) {
              case 'pong':
                console.log('[SmartAIAssistant] Server heartbeat received');
                break;
                
              case 'ai_suggestions':
                if (data.success && data.suggestions) {
                  handleNewSuggestions(data.suggestions, data.context || 'building');
                }
                break;
                
              case 'connection':
                setConnectionStatus('Connected');
                setConfidence(90);
                break;
                
              case 'error':
                console.error('[SmartAIAssistant] Server error:', data.error);
                setLastError(data.error);
                break;
                
              default:
                console.log('[SmartAIAssistant] Unhandled message type:', data.type);
            }
          } catch (error) {
            console.error('[SmartAIAssistant] Parse error:', error);
          }
        };
        
        websocket.onerror = (error) => {
          console.error('[SmartAIAssistant] WebSocket error:', error);
          setConnectionStatus('Error');
          setLastError('Connection error');
          setConfidence(60);
        };
        
        websocket.onclose = () => {
          console.log('[SmartAIAssistant] WebSocket disconnected');
          setIsConnected(false);
          setConnectionStatus('Disconnected');
          setWs(null);
          setConfidence(60);
          
          // Reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000);
        };
        
      } catch (error) {
        console.error('[SmartAIAssistant] Failed to create WebSocket:', error);
        setConnectionStatus('Failed');
        setConfidence(60);
        setTimeout(connectWebSocket, 5000);
      }
    };
    
    if (!propWs) {
      connectWebSocket();
    } else {
      setWs(propWs);
      setIsConnected(true);
      setConnectionStatus('Connected');
      setConfidence(90);
    }
    
    return () => {
      if (ws && !propWs) {
        ws.close();
      }
    };
  }, [propWs]);
  
  // Monitor canvas changes and request suggestions
  useEffect(() => {
    if (isConnected && ws && canvasModels.length > 0) {
      console.log('[SmartAIAssistant] Canvas changed, requesting new suggestions');
      requestAISuggestions(ws, 'building');
    }
  }, [canvasModels.length, isConnected, ws]);
  
  const requestAISuggestions = (websocket: WebSocket, context: string) => {
    if (websocket.readyState !== WebSocket.OPEN) {
      console.warn('[SmartAIAssistant] WebSocket not ready');
      return;
    }
    
    console.log('[SmartAIAssistant] Requesting suggestions for context:', context);
    
    websocket.send(JSON.stringify({
      type: 'get_ai_suggestions',
      data: {
        context: context,
        currentStructures: canvasModels.map((m: any) => m.type || m.name || 'structure'),
        mode: activeMode
      }
    }));
  };
  
  const handleNewSuggestions = (suggestionTexts: string[], context: string) => {
    console.log('[SmartAIAssistant] Processing', suggestionTexts.length, 'new suggestions');
    
    const newSuggestions = suggestionTexts.map((text, index) => ({
      id: `${Date.now()}_${index}`,
      type: context as 'building' | 'defense' | 'optimization',
      content: text,
      confidence: 75 + Math.random() * 25
    }));
    
    setSuggestions(newSuggestions);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      suggestionsGenerated: prev.suggestionsGenerated + newSuggestions.length
    }));
  };
  
  const analyzeBase = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[SmartAIAssistant] Analyzing base...');
    
    ws.send(JSON.stringify({
      type: 'analyze_base',
      data: {
        baseData: {
          name: 'Current Base',
          structures: canvasModels.map((m: any) => ({
            type: m.type || m.name || 'structure',
            position: m.position || [0, 0, 0]
          }))
        }
      }
    }));
    
    // Also get defense-specific suggestions
    requestAISuggestions(ws, 'defense');
  };
  
  const getSuggestions = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[SmartAIAssistant] Getting new suggestions...');
    requestAISuggestions(ws, 'optimization');
  };
  
  const optimizeBase = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[SmartAIAssistant] Optimizing base...');
    
    ws.send(JSON.stringify({
      type: 'optimize_base',
      data: {
        structures: canvasModels
      }
    }));
  };
  
  const trainAI = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setLastError('Not connected');
      return;
    }
    
    console.log('[SmartAIAssistant] Training AI with current base...');
    
    ws.send(JSON.stringify({
      type: 'learn_pattern',
      data: {
        pattern: 'user_base',
        structures: canvasModels
      }
    }));
    
    // Update learning progress
    setStats(prev => ({
      ...prev,
      learningProgress: Math.min(100, prev.learningProgress + 10)
    }));
  };
  
  const applySuggestion = (suggestionId: string) => {
    console.log('[SmartAIAssistant] Applying suggestion:', suggestionId);
    
    // Update stats
    setStats(prev => ({
      ...prev,
      suggestionsApplied: prev.suggestionsApplied + 1
    }));
    
    // Remove applied suggestion
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };
  
  if (isMinimized) {
    return (
      <div 
        className="ai-assistant-minimized" 
        style={{ top: '20vh', right: '2vw', cursor: 'pointer' }}
        onClick={() => setIsMinimized(false)}
      >
        🤖 AI Assistant
        {suggestions.length > 0 && <div className="suggestion-count">{suggestions.length}</div>}
        {!isConnected && <span style={{ color: 'red', fontSize: '10px' }}> ●</span>}
      </div>
    );
  }
  
  return (
    <div 
      className="ai-assistant-panel"
      style={{ 
        top: '20vh', 
        right: '2vw',
        width: '18vw',
        height: '60vh'
      }}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-title">
          🤖 AI Assistant
        </div>
        <div className="ai-controls">
          <button className="ai-btn-small" onClick={() => setIsMinimized(true)}>−</button>
        </div>
      </div>
      
      {/* AI Status */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black', background: '#f0f0f0' }}>
        <div style={{ fontSize: '11px', marginBottom: '4px' }}>
          <strong>AI Status:</strong>
        </div>
        <div style={{ fontSize: '10px' }}>
          <div>
            <span style={{ 
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isConnected ? '#4CAF50' : '#f44336',
              marginRight: '5px'
            }}/>
            {connectionStatus}
          </div>
          <div>Confidence: {confidence}%</div>
        </div>
      </div>
      
      {/* AI Modes */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <div style={{ fontSize: '11px', marginBottom: '4px' }}>
          <strong>AI Modes:</strong>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {['Collaborative', 'Teaching', 'Background', 'Autopilot', 'Learning'].map(mode => (
            <label key={mode} style={{ fontSize: '10px', display: 'flex', alignItems: 'center' }}>
              <input 
                type="radio"
                checked={activeMode === mode}
                onChange={() => setActiveMode(mode as any)}
                style={{ marginRight: '2px' }}
              />
              {mode}
            </label>
          ))}
        </div>
      </div>
      
      {/* Stats */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black', background: '#f9f9f9' }}>
        <div style={{ fontSize: '10px' }}>
          <div>Suggestions Generated: {stats.suggestionsGenerated}</div>
          <div>Suggestions Applied: {stats.suggestionsApplied}</div>
          <div>Learning Progress: {stats.learningProgress}%</div>
        </div>
      </div>
      
      {/* Error Display */}
      {lastError && (
        <div style={{ padding: '8px 12px', background: '#ffebee', borderBottom: '1px solid #f44336' }}>
          <div style={{ fontSize: '10px', color: '#c62828' }}>
            ⚠️ {lastError}
          </div>
        </div>
      )}
      
      {/* Suggestions */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div className="suggestions-header">
          💡 AI Suggestions ({suggestions.length})
        </div>
        <div className="suggestions-list" style={{ flex: 1, overflowY: 'auto' }}>
          {suggestions.length === 0 ? (
            <div style={{ padding: '10px', fontSize: '11px', color: '#666', textAlign: 'center' }}>
              No suggestions yet. Click "Get Suggestions" or place structures to get AI help.
            </div>
          ) : (
            suggestions.map(suggestion => (
              <div key={suggestion.id} className="suggestion-item">
                <div className="suggestion-header">
                  <span className="suggestion-type">
                    {suggestion.type === 'building' ? '🏗️' : 
                     suggestion.type === 'defense' ? '🛡️' : '⚡'} {suggestion.type}
                  </span>
                  <span className="suggestion-confidence">
                    {suggestion.confidence.toFixed(0)}%
                  </span>
                </div>
                <div className="suggestion-content">
                  {suggestion.content}
                </div>
                <button 
                  className="ai-btn-apply"
                  onClick={() => applySuggestion(suggestion.id)}
                >
                  ✓ Apply
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions" style={{ padding: '8px' }}>
        <button 
          className="ai-btn-action"
          onClick={analyzeBase}
          disabled={!isConnected || canvasModels.length === 0}
        >
          🔍 Analyze Base
        </button>
        <button 
          className="ai-btn-action"
          onClick={getSuggestions}
          disabled={!isConnected}
        >
          💡 Get Suggestions
        </button>
        <button 
          className="ai-btn-action"
          onClick={optimizeBase}
          disabled={!isConnected || canvasModels.length === 0}
        >
          ⚡ Optimize Base
        </button>
        <button 
          className="ai-btn-action"
          onClick={trainAI}
          disabled={!isConnected || canvasModels.length === 0}
        >
          🧠 Train AI
        </button>
      </div>
    </div>
  );
};