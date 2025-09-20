import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../Store';
import './smart-panels.css';

interface SmartBaseLearningProps {
  websocketConnection?: WebSocket;
}

interface BaseAnalysis {
  summary: string;
  metrics: {
    total_structures: number;
    wall_count: number;
    foundation_count: number;
    door_count: number;
    roof_count: number;
    window_count: number;
    turret_count: number;
  };
  defense_score: number;
  pattern: string;
  complexity: string;
  insights: string[];
  improvement: {
    current_score: number;
    previous_avg: number;
    improvement: number;
    trend: string;
  };
  learning_stats: {
    total_bases_learned: number;
    average_score: number;
    your_score: number;
  };
}

export const SmartBaseLearning: React.FC<SmartBaseLearningProps> = () => {
  const [position, setPosition] = useState({ x: window.innerWidth - 320, y: 80 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  // WebSocket state
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Learning state - REAL DATA
  const [basesAnalyzed, setBasesAnalyzed] = useState(0);
  const [averageScore, setAverageScore] = useState(0);
  const [lastAnalysis, setLastAnalysis] = useState<BaseAnalysis | null>(null);
  const [learningProgress, setLearningProgress] = useState(0);
  const [isLearning, setIsLearning] = useState(false);
  const [insights, setInsights] = useState<string[]>([]);
  const [defenseScore, setDefenseScore] = useState<number>(0);
  const [improvement, setImprovement] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray.canvas_models_array);
  
  // Connect to REAL learning server
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const websocket = new WebSocket('ws://localhost:8765');
        
        websocket.onopen = () => {
          console.log('✅ Connected to REAL Base Learning Server');
          setIsConnected(true);
          
          // Get initial statistics
          websocket.send(JSON.stringify({ type: 'get_statistics' }));
        };
        
        websocket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('📨 Real data received:', data.type);
            
            switch(data.type) {
              case 'connection':
                if (data.statistics) {
                  setBasesAnalyzed(data.statistics.total_bases_learned);
                  setAverageScore(data.statistics.average_defense_score);
                }
                break;
                
              case 'base_analysis':
                if (data.success && data.analysis) {
                  const analysis = data.analysis;
                  setLastAnalysis(analysis);
                  
                  // Update real statistics
                  if (analysis.learning_stats) {
                    setBasesAnalyzed(analysis.learning_stats.total_bases_learned);
                    setAverageScore(analysis.learning_stats.average_score);
                    setDefenseScore(analysis.learning_stats.your_score);
                  }
                  
                  // Show insights
                  if (analysis.insights) {
                    setInsights(analysis.insights);
                  }
                  
                  // Show improvement
                  if (analysis.improvement) {
                    const imp = analysis.improvement;
                    if (imp.improvement > 0) {
                      setImprovement(`📈 +${imp.improvement.toFixed(1)} points improvement!`);
                    } else if (imp.improvement < 0) {
                      setImprovement(`📉 ${imp.improvement.toFixed(1)} points below previous`);
                    } else {
                      setImprovement('First base analyzed - baseline set');
                    }
                  }
                  
                  setIsLearning(false);
                  setLearningProgress(100);
                }
                break;
                
              case 'statistics':
                if (data.stats) {
                  setBasesAnalyzed(data.stats.total_bases_learned);
                  setAverageScore(data.stats.average_defense_score);
                }
                break;
                
              case 'defense_score':
                if (data.success) {
                  setDefenseScore(data.score);
                  if (data.feedback) {
                    setInsights(data.feedback);
                  }
                }
                break;
            }
          } catch (error) {
            console.error('Error processing message:', error);
          }
        };
        
        websocket.onclose = () => {
          console.log('❌ Disconnected from learning server');
          setIsConnected(false);
          setWs(null);
          // Reconnect after 2 seconds
          setTimeout(connectWebSocket, 2000);
        };
        
        websocket.onerror = (error) => {
          console.error('WebSocket error:', error);
        };
        
        setWs(websocket);
      } catch (error) {
        console.error('Failed to connect:', error);
        setTimeout(connectWebSocket, 2000);
      }
    };
    
    connectWebSocket();
    
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);
  
  // Analyze current base with REAL learning
  const analyzeCurrentBase = () => {
    if (!ws || !isConnected || canvasModels.length === 0) return;
    
    setIsLearning(true);
    setLearningProgress(0);
    
    // Animate progress
    const interval = setInterval(() => {
      setLearningProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);
    
    // Send REAL base data
    const baseData = {
      name: `Base_${new Date().toISOString()}`,
      structures: canvasModels.map((model: any) => ({
        type: model.type || model.name || 'unknown',
        position: model.position || [0, 0, 0],
        rotation: model.rotation || [0, 0, 0]
      }))
    };
    
    // Send for real analysis
    ws.send(JSON.stringify({
      type: 'analyze_base',
      data: { baseData }
    }));
    
    // Also get defense score
    const wallCount = canvasModels.filter((m: any) => 
      (m.type || m.name || '').toLowerCase().includes('wall')
    ).length;
    
    const gateCount = canvasModels.filter((m: any) => 
      (m.type || m.name || '').toLowerCase().includes('door') ||
      (m.type || m.name || '').toLowerCase().includes('gate')
    ).length;
    
    ws.send(JSON.stringify({
      type: 'get_defense_score',
      data: {
        baseLayout: {
          walls: wallCount,
          gates: gateCount,
          foundations: canvasModels.filter((m: any) => 
            (m.type || m.name || '').toLowerCase().includes('foundation')
          ).length,
          roofs: canvasModels.filter((m: any) => 
            (m.type || m.name || '').toLowerCase().includes('roof')
          ).length,
          turrets: 0
        }
      }
    }));
  };
  
  // File upload handler
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !ws || !isConnected) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const baseData = JSON.parse(e.target?.result as string);
        
        setIsLearning(true);
        setLearningProgress(0);
        
        // Send for real analysis
        ws.send(JSON.stringify({
          type: 'analyze_base',
          data: { baseData }
        }));
        
        // Learn pattern
        ws.send(JSON.stringify({
          type: 'learn_pattern',
          data: {
            pattern: 'imported_base',
            structures: baseData.structures || []
          }
        }));
      } catch (error) {
        console.error('Failed to parse base file:', error);
      }
    };
    reader.readAsText(file);
  };
  
  // Drag handling
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isLocked || isMinimized) return;
    setIsDragging(true);
    
    const startX = e.clientX - position.x;
    const startY = e.clientY - position.y;
    
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - startX,
        y: e.clientY - startY
      });
    };
    
    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  if (isMinimized) {
    return (
      <div 
        className="smart-panel minimized"
        style={{ left: position.x, top: position.y }}
      >
        <div className="smart-panel-header" onMouseDown={handleMouseDown}>
          <span>📚 Base Learning</span>
          <button onClick={() => setIsMinimized(false)}>□</button>
        </div>
      </div>
    );
  }
  
  return (
    <div 
      className={`smart-panel ${isLocked ? 'locked' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{ 
        left: position.x, 
        top: position.y,
        width: '300px',
        maxHeight: '500px',
        backgroundColor: '#1a1a1a',
        border: '2px solid #333',
        borderRadius: '8px',
        color: '#fff'
      }}
    >
      <div className="smart-panel-header" onMouseDown={handleMouseDown} style={{
        padding: '10px',
        backgroundColor: '#2a2a2a',
        borderBottom: '1px solid #444',
        cursor: 'move',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <span style={{ fontWeight: 'bold' }}>📚 Base Learning</span>
          {isConnected ? (
            <span style={{ color: '#4CAF50', fontSize: '10px', marginLeft: '10px' }}>
              ● LIVE
            </span>
          ) : (
            <span style={{ color: '#f44336', fontSize: '10px', marginLeft: '10px' }}>
              ● OFFLINE
            </span>
          )}
        </div>
        <div>
          <button 
            onClick={() => setIsLocked(!isLocked)}
            style={{ marginRight: '5px', background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            {isLocked ? '🔒' : '🔓'}
          </button>
          <button 
            onClick={() => setIsMinimized(true)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            −
          </button>
        </div>
      </div>
      
      <div className="smart-panel-content" style={{ padding: '10px', overflowY: 'auto', maxHeight: '400px' }}>
        {/* Real Statistics */}
        <div style={{ 
          backgroundColor: '#2a2a2a', 
          padding: '10px', 
          borderRadius: '4px', 
          marginBottom: '10px' 
        }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>📊 Real Statistics</h4>
          <div style={{ fontSize: '12px' }}>
            <div>Bases Learned: <strong>{basesAnalyzed}</strong></div>
            <div>Average Score: <strong>{averageScore.toFixed(1)}/100</strong></div>
            <div>Your Score: <strong style={{ color: defenseScore > averageScore ? '#4CAF50' : '#ff9800' }}>
              {defenseScore.toFixed(1)}/100
            </strong></div>
          </div>
        </div>
        
        {/* Actions */}
        <div style={{ marginBottom: '10px' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={!isConnected}
            style={{
              width: '100%',
              padding: '8px',
              marginBottom: '5px',
              backgroundColor: isConnected ? '#2196F3' : '#666',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: isConnected ? 'pointer' : 'not-allowed'
            }}
          >
            📁 Load Base JSON
          </button>
          <button 
            onClick={analyzeCurrentBase}
            disabled={!isConnected || canvasModels.length === 0}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: isConnected && canvasModels.length > 0 ? '#4CAF50' : '#666',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: isConnected && canvasModels.length > 0 ? 'pointer' : 'not-allowed'
            }}
          >
            🔍 Analyze Current ({canvasModels.length} structures)
          </button>
        </div>
        
        {/* Learning Progress */}
        {isLearning && (
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', marginBottom: '5px' }}>Learning...</div>
            <div style={{ backgroundColor: '#333', height: '20px', borderRadius: '4px' }}>
              <div style={{
                backgroundColor: '#4CAF50',
                height: '100%',
                width: `${learningProgress}%`,
                borderRadius: '4px',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
        )}
        
        {/* Improvement */}
        {improvement && (
          <div style={{
            padding: '10px',
            backgroundColor: improvement.includes('+') ? '#1b5e20' : '#b71c1c',
            borderRadius: '4px',
            marginBottom: '10px',
            fontSize: '12px'
          }}>
            {improvement}
          </div>
        )}
        
        {/* Insights */}
        {insights.length > 0 && (
          <div style={{ marginBottom: '10px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>💡 AI Insights</h4>
            {insights.map((insight, index) => (
              <div key={index} style={{
                padding: '8px',
                backgroundColor: '#2a2a2a',
                borderRadius: '4px',
                marginBottom: '5px',
                fontSize: '12px'
              }}>
                • {insight}
              </div>
            ))}
          </div>
        )}
        
        {/* Last Analysis Details */}
        {lastAnalysis && (
          <div style={{
            backgroundColor: '#2a2a2a',
            padding: '10px',
            borderRadius: '4px'
          }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>📋 Last Analysis</h4>
            <div style={{ fontSize: '12px' }}>
              <div>Pattern: <strong>{lastAnalysis.pattern}</strong></div>
              <div>Complexity: <strong>{lastAnalysis.complexity}</strong></div>
              <div>Walls: <strong>{lastAnalysis.metrics.wall_count}</strong></div>
              <div>Foundations: <strong>{lastAnalysis.metrics.foundation_count}</strong></div>
              <div>Defense Grade: <strong style={{
                color: lastAnalysis.defense_score >= 80 ? '#4CAF50' : 
                       lastAnalysis.defense_score >= 60 ? '#ff9800' : '#f44336'
              }}>
                {lastAnalysis.defense_score >= 90 ? 'S' :
                 lastAnalysis.defense_score >= 80 ? 'A' :
                 lastAnalysis.defense_score >= 70 ? 'B' :
                 lastAnalysis.defense_score >= 60 ? 'C' : 'D'}
              </strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};