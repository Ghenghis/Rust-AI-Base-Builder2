import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../Store';
import './ai-assistant.css';

interface AIMode {
  collaborative: boolean;
  teaching: boolean;
  background: boolean;
  takeover: boolean;
}

interface BuildingSuggestion {
  id: string;
  type: 'placement' | 'upgrade' | 'defense' | 'efficiency';
  structure: string;
  position: { x: number, z: number };
  reasoning: string;
  confidence: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export const AIAssistantNative: React.FC = () => {
  const dispatch = useDispatch();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [aiMode, setAiMode] = useState<AIMode>({
    collaborative: true,
    teaching: false,
    background: false,
    takeover: false
  });
  
  const [suggestions, setSuggestions] = useState<BuildingSuggestion[]>([]);
  const [aiConnected, setAiConnected] = useState(false);
  const [defenseScore, setDefenseScore] = useState(0);
  const [buildingProgress, setBuildingProgress] = useState(0);
  const [learningLevel, setLearningLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray.canvas_models_array);
  const pageMode = useSelector((state: RootState) => state.pageSettings.page_mode);
  
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelSize, setPanelSize] = useState({ width: 320, height: 450 });
  
  // WebSocket connection for real-time AI communication
  useEffect(() => {
    const connectAI = () => {
      const ws = new WebSocket('ws://localhost:8765');
      
      ws.onopen = () => {
        setAiConnected(true);
        console.log('🤖 AI Assistant Connected');
        
        // Initialize AI with current base state
        ws.send(JSON.stringify({
          type: 'init_session',
          mode: aiMode,
          learning_level: learningLevel,
          current_base: canvasModels
        }));
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleAIMessage(data);
      };
      
      ws.onclose = () => {
        setAiConnected(false);
        setTimeout(connectAI, 3000); // Auto-reconnect
      };
    };
    
    connectAI();
  }, [aiMode, learningLevel]);
  
  const handleAIMessage = (data: any) => {
    switch (data.type) {
      case 'building_suggestion':
        setSuggestions(prev => [...prev, data.suggestion]);
        break;
        
      case 'defense_analysis':
        setDefenseScore(data.score);
        break;
        
      case 'ai_building_progress':
        setBuildingProgress(data.progress);
        break;
        
      case 'teaching_tip':
        showTeachingTip(data.tip);
        break;
        
      case 'takeover_request':
        handleTakeoverRequest(data);
        break;
    }
  };
  
  const showTeachingTip = (tip: string) => {
    // Show contextual teaching tip in UI
    console.log('📚 Teaching Tip:', tip);
  };
  
  const handleTakeoverRequest = (data: any) => {
    if (aiMode.takeover) {
      // AI can take over building
      console.log('🤖 AI Taking Over Building');
    }
  };
  
  const toggleMode = (mode: keyof AIMode) => {
    setAiMode(prev => ({
      ...prev,
      [mode]: !prev[mode]
    }));
  };
  
  const applySuggestion = (suggestion: BuildingSuggestion) => {
    // Apply AI suggestion to the base
    console.log('Applying suggestion:', suggestion);
    
    // Remove suggestion from list
    setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    
    // Dispatch action to place structure
    // This would integrate with existing placement system
  };
  
  const dismissSuggestion = (suggestionId: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#ff4444';
      case 'high': return '#ff8800';
      case 'medium': return '#ffcc00';
      case 'low': return '#88cc88';
      default: return '#cccccc';
    }
  };
  
  const getDefenseRating = () => {
    if (defenseScore >= 90) return { text: 'Fortress', color: '#4CAF50' };
    if (defenseScore >= 75) return { text: 'Strong', color: '#8BC34A' };
    if (defenseScore >= 50) return { text: 'Decent', color: '#FF9800' };
    if (defenseScore >= 25) return { text: 'Weak', color: '#FF5722' };
    return { text: 'Vulnerable', color: '#F44336' };
  };
  
  const rating = getDefenseRating();
  
  if (isMinimized) {
    return (
      <div className="ai-assistant-minimized" onClick={() => setIsMinimized(false)}>
        <div className="ai-status-indicator" style={{ backgroundColor: aiConnected ? '#4CAF50' : '#F44336' }} />
        🤖 AI
        {suggestions.length > 0 && (
          <div className="suggestion-count">{suggestions.length}</div>
        )}
      </div>
    );
  }
  
  return (
    <div 
      ref={panelRef}
      className="ai-assistant-panel"
      style={{ 
        width: panelSize.width, 
        height: panelSize.height,
        resize: 'both',
        overflow: 'auto'
      }}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-title">
          <div className="ai-status-indicator" style={{ backgroundColor: aiConnected ? '#4CAF50' : '#F44336' }} />
          🤖 AI Assistant
        </div>
        <div className="ai-controls">
          <button className="ai-btn-small" onClick={() => setIsMinimized(true)}>−</button>
        </div>
      </div>
      
      {/* AI Modes */}
      <div className="ai-modes">
        <div className="mode-row">
          <label className="mode-toggle">
            <input 
              type="checkbox" 
              checked={aiMode.collaborative}
              onChange={() => toggleMode('collaborative')}
            />
            <span>Collaborative</span>
          </label>
          <label className="mode-toggle">
            <input 
              type="checkbox" 
              checked={aiMode.teaching}
              onChange={() => toggleMode('teaching')}
            />
            <span>Teaching</span>
          </label>
        </div>
        <div className="mode-row">
          <label className="mode-toggle">
            <input 
              type="checkbox" 
              checked={aiMode.background}
              onChange={() => toggleMode('background')}
            />
            <span>Background</span>
          </label>
          <label className="mode-toggle">
            <input 
              type="checkbox" 
              checked={aiMode.takeover}
              onChange={() => toggleMode('takeover')}
            />
            <span>AI Takeover</span>
          </label>
        </div>
      </div>
      
      {/* Learning Level */}
      <div className="learning-level">
        <label>Learning Level:</label>
        <select 
          value={learningLevel} 
          onChange={(e) => setLearningLevel(e.target.value as any)}
          className="ai-select"
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>
      
      {/* Defense Score */}
      <div className="defense-section">
        <div className="defense-header">
          <span>Defense Rating</span>
          <span style={{ color: rating.color, fontWeight: 'bold' }}>
            {defenseScore}/100 ({rating.text})
          </span>
        </div>
        <div className="defense-bar">
          <div 
            className="defense-fill" 
            style={{ 
              width: `${defenseScore}%`, 
              backgroundColor: rating.color 
            }} 
          />
        </div>
      </div>
      
      {/* AI Building Progress */}
      {aiMode.background && buildingProgress > 0 && (
        <div className="building-progress">
          <div className="progress-header">
            <span>🤖 AI Building...</span>
            <span>{buildingProgress}%</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${buildingProgress}%` }} 
            />
          </div>
        </div>
      )}
      
      {/* Suggestions */}
      <div className="suggestions-section">
        <div className="suggestions-header">
          💡 AI Suggestions ({suggestions.length})
        </div>
        <div className="suggestions-list">
          {suggestions.slice(0, 3).map(suggestion => (
            <div key={suggestion.id} className="suggestion-item">
              <div className="suggestion-header">
                <span className="suggestion-type">{suggestion.type}</span>
                <div 
                  className="priority-indicator"
                  style={{ backgroundColor: getPriorityColor(suggestion.priority) }}
                />
              </div>
              <div className="suggestion-content">
                <div className="suggestion-structure">{suggestion.structure}</div>
                <div className="suggestion-reasoning">{suggestion.reasoning}</div>
                <div className="suggestion-confidence">
                  Confidence: {(suggestion.confidence * 100).toFixed(0)}%
                </div>
              </div>
              <div className="suggestion-actions">
                <button 
                  className="ai-btn-apply"
                  onClick={() => applySuggestion(suggestion)}
                >
                  Apply
                </button>
                <button 
                  className="ai-btn-dismiss"
                  onClick={() => dismissSuggestion(suggestion.id)}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="ai-btn-action">🔍 Analyze Base</button>
        <button className="ai-btn-action">🎯 Optimize Layout</button>
        <button className="ai-btn-action">🛡️ Strengthen Defense</button>
      </div>
    </div>
  );
};
