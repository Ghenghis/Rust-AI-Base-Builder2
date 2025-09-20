import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../Store';
import './smart-panels.css';

interface SmartBaseLearningProps {
  websocketConnection?: WebSocket;
}

interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
}

interface BaseResult {
  name?: string;
  guidelines_compliance?: {
    overall_score: number;
  };
  base_analysis?: {
    total_structures: number;
  };
}

interface ResearchResult {
  source: string;
  relevance_score: number;
  content?: string;
}

// Custom hook for drag and drop
const useDragAndDrop = (isLocked: boolean, isMinimized: boolean) => {
  const [position, setPosition] = useState({ x: window.innerWidth - 660, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0
  });
  
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isLocked || isMinimized) return;
    
    setIsDragging(true);
    dragRef.current = {
      isDragging: true,
      startX: e.clientX - position.x,
      startY: e.clientY - position.y
    };
  };
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragRef.current.isDragging && !isLocked) {
        setPosition({
          x: e.clientX - dragRef.current.startX,
          y: e.clientY - dragRef.current.startY
        });
      }
    };
    
    const handleMouseUp = () => {
      dragRef.current.isDragging = false;
      setIsDragging(false);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isLocked]);
  
  return { position, isDragging, handleMouseDown };
};

// Custom hook for WebSocket connection management
const useEnhancedWebSocket = () => {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttempts = useRef(0);

  const connect = useCallback(() => {
    try {
      const websocket = new WebSocket('ws://localhost:8765');
      
      websocket.onopen = () => {
        console.log('✅ WebSocket connected to base learning server');
        setIsConnected(true);
        reconnectAttempts.current = 0;
        
        // Send initial ping to verify connection
        websocket.send(JSON.stringify({ type: 'ping' }));
      };

      websocket.onclose = () => {
        console.log('❌ WebSocket disconnected');
        setIsConnected(false);
        setWs(null);
        
        // Attempt reconnection
        if (reconnectAttempts.current < 5) {
          reconnectAttempts.current++;
          reconnectTimeoutRef.current = setTimeout(connect, 2000 * reconnectAttempts.current);
        }
      };

      websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      setWs(websocket);
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }, []);

  useEffect(() => {
    connect();
    
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (ws) {
        ws.close();
      }
    };
  }, []);

  return { websocket: ws, isConnected };
};

// Component sections remain the same...
const BaseLearningSection: React.FC<{
  fileInputRef: React.RefObject<HTMLInputElement>;
  canvasModels: any[];
  onFileClick: () => void;
  onAnalyze: () => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isConnected: boolean;
}> = ({ fileInputRef, canvasModels, onFileClick, onAnalyze, onFileChange, isConnected }) => (
  <div className="smart-section">
    <div className="smart-section-header">
      📚 Base Learning 
      {isConnected ? (
        <span style={{ color: '#4CAF50', fontSize: '10px', marginLeft: '5px' }}>● Connected</span>
      ) : (
        <span style={{ color: '#f44336', fontSize: '10px', marginLeft: '5px' }}>● Disconnected</span>
      )}
    </div>
    <div className="smart-section-content">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={onFileChange}
        style={{ display: 'none' }}
      />
      <button 
        className="smart-button primary"
        onClick={onFileClick}
        disabled={!isConnected}
      >
        📁 Load Base JSON
      </button>
      <button 
        className="smart-button success"
        onClick={onAnalyze}
        disabled={canvasModels.length === 0 || !isConnected}
      >
        🔍 Analyze Current
      </button>
    </div>
  </div>
);

// Main component
export const SmartBaseLearning: React.FC<SmartBaseLearningProps> = ({ websocketConnection: propWebSocket }) => {
  const [size] = useState({ width: 200, height: 380 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [activeTab, setActiveTab] = useState('learn');
  
  // Learning State
  const [loadedBases, setLoadedBases] = useState<BaseResult[]>([]);
  const [learningProgress, setLearningProgress] = useState(0);
  const [isLearning, setIsLearning] = useState(false);
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResults, setResearchResults] = useState<ResearchResult[]>([]);
  const [isResearching, setIsResearching] = useState(false);
  const [copyPasteKnowledge, setCopyPasteKnowledge] = useState<string>('');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [defenseScore, setDefenseScore] = useState<number>(0);
  
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray.canvas_models_array);
  
  // Use custom WebSocket hook if no prop provided
  const { websocket: ownWebSocket, isConnected } = useEnhancedWebSocket();
  const websocketConnection = propWebSocket || ownWebSocket;
  
  const { position, isDragging, handleMouseDown } = useDragAndDrop(isLocked, isMinimized);
  
  // WebSocket message handler
  useEffect(() => {
    if (!websocketConnection) return;
    
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received WebSocket message:', data.type);
        
        // Handle different message types
        if (data.type === 'base_analysis' && data.success) {
          const analysis = data.analysis;
          setLoadedBases(prev => [...prev, {
            name: analysis.summary,
            guidelines_compliance: { overall_score: 0.8 },
            base_analysis: { total_structures: analysis.metrics?.total_structures || 0 }
          }]);
          setLearningProgress(100);
          setIsLearning(false);
          
          // Display recommendations
          if (analysis.recommendations?.length > 0) {
            setAiSuggestions(analysis.recommendations);
          }
        } else if (data.type === 'ai_suggestions' && data.success) {
          setAiSuggestions(data.suggestions || []);
        } else if (data.type === 'defense_score' && data.success) {
          setDefenseScore(data.score || 0);
        } else if (data.type === 'pattern_learned' && data.success) {
          console.log('Pattern learned successfully');
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    websocketConnection.addEventListener('message', handleMessage);
    return () => websocketConnection.removeEventListener('message', handleMessage);
  }, [websocketConnection]);
  
  // Send message helper
  const sendMessage = useCallback((type: string, data: any = {}) => {
    if (!websocketConnection || websocketConnection.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket not connected');
      return;
    }
    
    const message = {
      type,
      data,
      timestamp: Date.now()
    };
    
    console.log('Sending WebSocket message:', type);
    websocketConnection.send(JSON.stringify(message));
  }, [websocketConnection]);
  
  // Learning animation
  const startLearningAnimation = () => {
    setIsLearning(true);
    setLearningProgress(0);
    
    const progressInterval = setInterval(() => {
      setLearningProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);
  };
  
  // Analyze current base
  const analyzeCurrentBase = () => {
    if (canvasModels.length === 0) return;
    
    startLearningAnimation();
    
    const baseData = {
      name: 'Current Base',
      structures: canvasModels.map((model: any) => ({
        type: model.type || model.name || 'unknown',
        position: model.position || [0, 0, 0],
        rotation: model.rotation || [0, 0, 0]
      }))
    };
    
    sendMessage('analyze_base', { baseData });
    
    // Also get AI suggestions
    sendMessage('get_ai_suggestions', {
      context: 'building',
      currentStructures: canvasModels.map((m: any) => m.type || m.name)
    });
    
    // Get defense score
    const wallCount = canvasModels.filter((m: any) => 
      m.type?.includes('wall') || m.name?.includes('wall')
    ).length;
    
    const gateCount = canvasModels.filter((m: any) => 
      m.type?.includes('gate') || m.type?.includes('door') || m.name?.includes('door')
    ).length;
    
    sendMessage('get_defense_score', {
      baseLayout: {
        walls: wallCount,
        gates: gateCount,
        turrets: 0
      }
    });
  };
  
  // File upload handler
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const baseData = JSON.parse(e.target?.result as string);
        startLearningAnimation();
        sendMessage('analyze_base', { baseData });
        sendMessage('learn_pattern', {
          pattern: 'imported_base',
          structures: baseData.structures || []
        });
      } catch (error) {
        console.error('Failed to parse base file:', error);
      }
    };
    reader.readAsText(file);
  };
  
  // Tab content rendering
  const renderTabContent = () => {
    const tabs: { [key: string]: JSX.Element } = {
      'learn': (
        <div className="smart-tab-content">
          <BaseLearningSection
            fileInputRef={fileInputRef}
            canvasModels={canvasModels}
            onFileClick={() => fileInputRef.current?.click()}
            onAnalyze={analyzeCurrentBase}
            onFileChange={handleFileUpload}
            isConnected={isConnected}
          />
          
          {isLearning && (
            <div className="smart-section">
              <div className="smart-section-header">🧠 Learning Progress</div>
              <div className="smart-section-content">
                <div className="smart-progress">
                  <div 
                    className="smart-progress-fill" 
                    style={{ width: `${learningProgress}%` }}
                  />
                </div>
              </div>
            </div>
          )}
          
          {defenseScore > 0 && (
            <div className="smart-section">
              <div className="smart-section-header">🛡️ Defense Score</div>
              <div className="smart-section-content">
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: defenseScore > 70 ? '#4CAF50' : '#ff9800' }}>
                  {defenseScore}/100
                </div>
              </div>
            </div>
          )}
          
          {aiSuggestions.length > 0 && (
            <div className="smart-section">
              <div className="smart-section-header">💡 AI Suggestions</div>
              <div className="smart-list">
                {aiSuggestions.map((suggestion, index) => (
                  <div key={index} className="smart-list-item">
                    <div className="smart-list-item-content">{suggestion}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="smart-section">
            <div className="smart-section-header">📋 Analyzed Bases ({loadedBases.length})</div>
            <div className="smart-list">
              {loadedBases.slice(0, 3).map((base, index) => (
                <div key={index} className="smart-list-item">
                  <div className="smart-list-item-header">
                    <span className="smart-list-item-title">{base.name || `Base ${index + 1}`}</span>
                  </div>
                  <div className="smart-list-item-content">
                    Structures: {base.base_analysis?.total_structures || 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
      'research': (
        <div className="smart-tab-content">
          <div className="smart-section">
            <div className="smart-section-header">🔍 Quick Actions</div>
            <div className="smart-section-content">
              <button 
                className="smart-button primary"
                onClick={() => sendMessage('get_ai_suggestions', { context: 'defense' })}
                disabled={!isConnected}
              >
                🛡️ Defense Tips
              </button>
              <button 
                className="smart-button primary"
                onClick={() => sendMessage('get_ai_suggestions', { context: 'optimization' })}
                disabled={!isConnected}
              >
                ⚡ Optimization Tips
              </button>
            </div>
          </div>
        </div>
      )
    };
    
    return tabs[activeTab] || null;
  };
  
  // Minimized view
  if (isMinimized) {
    return (
      <div 
        className="smart-panel minimized"
        style={{ 
          left: position.x, 
          top: position.y,
          width: size.width
        }}
      >
        <div className="smart-panel-header" onMouseDown={handleMouseDown}>
          <div className="smart-panel-title">
            <span className="smart-panel-icon">📚</span>
            Base Learning
          </div>
          <div className="smart-panel-controls">
            <button className="smart-btn" onClick={() => setIsMinimized(false)}>□</button>
          </div>
        </div>
      </div>
    );
  }
  
  // Full panel view
  return (
    <div 
      ref={panelRef}
      className={`smart-panel ${isLocked ? 'locked' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{ 
        left: position.x, 
        top: position.y,
        width: size.width,
        height: size.height
      }}
    >
      <div className="smart-panel-header" onMouseDown={handleMouseDown}>
        <div className="smart-panel-title">
          <span className="smart-panel-icon">📚</span>
          Base Learning
        </div>
        <div className="smart-panel-controls">
          <button 
            className={`smart-btn lock-btn ${isLocked ? 'locked' : ''}`}
            onClick={() => setIsLocked(!isLocked)}
          >
            {isLocked ? '🔒' : '🔓'}
          </button>
          <button className="smart-btn" onClick={() => setIsMinimized(true)}>−</button>
        </div>
      </div>
      
      <div className="smart-tabs">
        {['learn', 'research'].map(tab => (
          <div 
            key={tab}
            className={`smart-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </div>
        ))}
      </div>
      
      <div className="smart-panel-content">
        {renderTabContent()}
      </div>
    </div>
  );
};