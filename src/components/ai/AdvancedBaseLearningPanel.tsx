import React, { useState, useEffect, useRef } from 'react';
import './smart-panels.css';

interface AdvancedBaseLearningPanelProps {
  websocketConnection?: WebSocket;
}

interface LearningStats {
  bases_processed: number;
  patterns_learned: number;
  innovations_created: number;
  learning_sessions: number;
  last_learning: string | null;
}

interface BasePattern {
  pattern_id: string;
  pattern_type: string;
  defense_score: number;
  efficiency_score: number;
  innovation_score: number;
  learned_from: string[];
}

interface GeneratedBase {
  base_type: string;
  generated_at: string;
  innovation_level: string;
  structures: any[];
  ai_generated: boolean;
}

export const AdvancedBaseLearningPanel: React.FC<AdvancedBaseLearningPanelProps> = ({
  websocketConnection
}) => {
  const [position, setPosition] = useState({ x: window.innerWidth - 420, y: 120 });
  const [size, setSize] = useState({ width: 400, height: 600 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState('learn');
  
  // Learning State
  const [learningStats, setLearningStats] = useState<LearningStats>({
    bases_processed: 0,
    patterns_learned: 0,
    innovations_created: 0,
    learning_sessions: 0,
    last_learning: null
  });
  
  const [learnedPatterns, setLearnedPatterns] = useState<BasePattern[]>([]);
  const [isLearning, setIsLearning] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);
  
  // Generation State
  const [selectedBaseType, setSelectedBaseType] = useState('hybrid');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedBases, setGeneratedBases] = useState<GeneratedBase[]>([]);
  
  // Teaching State
  const [teachingMode, setTeachingMode] = useState(false);
  const [currentLesson, setCurrentLesson] = useState('');
  const [teachingProgress, setTeachingProgress] = useState(0);
  const [userLevel, setUserLevel] = useState('beginner');
  
  // Web Research State
  const [isResearching, setIsResearching] = useState(false);
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResults, setResearchResults] = useState<any[]>([]);
  
  // Model Management
  const [modelPath, setModelPath] = useState('learned_base_ai_model');
  const [knowledgePath, setKnowledgePath] = useState('');
  
  const dragRef = useRef<HTMLDivElement>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // WebSocket message handling
  useEffect(() => {
    if (!websocketConnection) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        processWebSocketMessage(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    const processWebSocketMessage = (data: any) => {
      switch (data.type) {
        case 'learningReport':
          handleLearningReport(data);
          break;
        case 'enhancedBaseGenerated':
          handleBaseGenerated(data);
          break;
        case 'learningModelSaved':
        case 'learningModelLoaded':
        case 'knowledgeExported':
        case 'knowledgeImported':
          handleSuccessMessage(data);
          break;
        case 'error':
          handleErrorMessage(data);
          break;
      }
    };

    const handleLearningReport = (data: any) => {
      setLearningStats(data.data.learning_stats || {});
      setLearnedPatterns(Object.values(data.data.learned_patterns || {}));
    };

    const handleBaseGenerated = (data: any) => {
      setGeneratedBases(prev => [data.data, ...prev.slice(0, 4)]);
      setIsGenerating(false);
    };

    const handleSuccessMessage = (_data: any) => {
      // Handle success messages - data parameter available if needed
      // Currently not using data but keeping for future implementation
    };

    const handleErrorMessage = (data: any) => {
      console.error('AI Learning Error:', data.data.message);
      setIsLearning(false);
      setIsGenerating(false);
      setIsResearching(false);
    };

    websocketConnection.addEventListener('message', handleMessage);
    return () => websocketConnection.removeEventListener('message', handleMessage);
  }, [websocketConnection]);

  // Load learning report on mount
  useEffect(() => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      getLearningReport();
    }
  }, [websocketConnection]);

  const sendMessage = (message: any) => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      websocketConnection.send(JSON.stringify(message));
    }
  };

  const getLearningReport = () => {
    sendMessage({ type: 'getLearningReport', data: {} });
  };

  const generateEnhancedBase = () => {
    setIsGenerating(true);
    sendMessage({
      type: 'generateEnhancedBase',
      data: { baseType: selectedBaseType }
    });
  };

  const saveLearningModel = () => {
    sendMessage({
      type: 'saveLearningModel',
      data: { modelPath }
    });
  };

  const loadLearningModel = () => {
    sendMessage({
      type: 'loadLearningModel',
      data: { modelPath }
    });
  };

  const exportKnowledge = () => {
    sendMessage({
      type: 'exportKnowledge',
      data: { exportPath: 'exported_base_knowledge.json' }
    });
  };

  const importKnowledge = () => {
    if (!knowledgePath) return;
    sendMessage({
      type: 'importKnowledge',
      data: { importPath: knowledgePath }
    });
  };

  const startTeachingMode = () => {
    setTeachingMode(true);
    setCurrentLesson('Welcome to AI Base Building Tutorial!');
    setTeachingProgress(0);
  };

  const startWebResearch = () => {
    if (!researchQuery) return;
    setIsResearching(true);
    // This would integrate with web research API
    setTimeout(() => {
      setResearchResults([
        { title: 'Advanced Rust Base Designs', url: '#', summary: 'Latest defensive strategies' },
        { title: 'Honeycomb Base Layouts', url: '#', summary: 'Efficient space utilization' },
        { title: 'Multi-layer Defense Systems', url: '#', summary: 'Raid-resistant designs' }
      ]);
      setIsResearching(false);
    }, 3000);
  };

  // Drag functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    const rect = dragRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && !isLocked) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  if (isMinimized) {
    return (
      <div
        className="smart-panel minimized"
        style={{ left: position.x, top: position.y }}
        onClick={() => setIsMinimized(false)}
      >
        🧠 AI Base Learning
      </div>
    );
  }

  return (
    <div
      ref={dragRef}
      className={`smart-panel ${isDragging ? 'dragging' : ''}`}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex: 1000
      }}
    >
      {/* Header */}
      <div
        className="panel-header"
        onMouseDown={handleMouseDown}
        style={{ cursor: isLocked ? 'default' : 'move' }}
      >
        <div className="panel-title">
          🧠 AI Base Learning
          <span className="status-indicator">
            {isLearning ? '🔄' : '✅'}
          </span>
        </div>
        <div className="panel-controls">
          <button onClick={() => setIsLocked(!isLocked)} title={isLocked ? 'Unlock' : 'Lock'}>
            {isLocked ? '🔒' : '🔓'}
          </button>
          <button onClick={() => setIsMinimized(true)} title="Minimize">−</button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={activeTab === 'learn' ? 'active' : ''}
          onClick={() => setActiveTab('learn')}
        >
          📚 Learn
        </button>
        <button
          className={activeTab === 'generate' ? 'active' : ''}
          onClick={() => setActiveTab('generate')}
        >
          🏗️ Generate
        </button>
        <button
          className={activeTab === 'teach' ? 'active' : ''}
          onClick={() => setActiveTab('teach')}
        >
          🎓 Teach
        </button>
        <button
          className={activeTab === 'research' ? 'active' : ''}
          onClick={() => setActiveTab('research')}
        >
          🔍 Research
        </button>
        <button
          className={activeTab === 'models' ? 'active' : ''}
          onClick={() => setActiveTab('models')}
        >
          💾 Models
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'learn' && (
          <div className="learn-tab">
            <div className="stats-section">
              <h4>📊 Learning Statistics</h4>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">Bases Processed:</span>
                  <span className="stat-value">{learningStats.bases_processed}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Patterns Learned:</span>
                  <span className="stat-value">{learningStats.patterns_learned}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Innovations Created:</span>
                  <span className="stat-value">{learningStats.innovations_created}</span>
                </div>
              </div>
            </div>

            <div className="patterns-section">
              <h4>🧩 Learned Patterns</h4>
              <div className="patterns-list">
                {learnedPatterns.slice(0, 5).map((pattern) => (
                  <div key={pattern.pattern_id} className="pattern-item">
                    <div className="pattern-header">
                      <span className="pattern-type">{pattern.pattern_type}</span>
                      <span className="pattern-score">{pattern.defense_score.toFixed(1)}</span>
                    </div>
                    <div className="pattern-details">
                      <small>From: {pattern.learned_from.join(', ')}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={getLearningReport} className="action-button">
              🔄 Refresh Learning Data
            </button>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="generate-tab">
            <div className="generation-controls">
              <h4>🏗️ Generate Enhanced Base</h4>
              
              <div className="control-group">
                <label>Base Type:</label>
                <select
                  value={selectedBaseType}
                  onChange={(e) => setSelectedBaseType(e.target.value)}
                >
                  <option value="defensive">🛡️ Defensive</option>
                  <option value="economic">💰 Economic</option>
                  <option value="hybrid">⚖️ Hybrid</option>
                </select>
              </div>

              <button
                onClick={generateEnhancedBase}
                disabled={isGenerating}
                className="action-button"
              >
                {isGenerating ? '🔄 Generating...' : '🚀 Generate Base'}
              </button>
            </div>

            <div className="generated-bases">
              <h4>📋 Generated Bases</h4>
              {generatedBases.map((base, index) => (
                <div key={index} className="generated-base-item">
                  <div className="base-header">
                    <span className="base-type">{base.base_type}</span>
                    <span className="innovation-level">{base.innovation_level}</span>
                  </div>
                  <div className="base-details">
                    <small>Generated: {new Date(base.generated_at).toLocaleString()}</small>
                  </div>
                  <button className="use-base-button">📥 Use This Base</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'teach' && (
          <div className="teach-tab">
            <div className="teaching-controls">
              <h4>🎓 Interactive Teaching Mode</h4>
              
              <div className="control-group">
                <label>Your Level:</label>
                <select
                  value={userLevel}
                  onChange={(e) => setUserLevel(e.target.value)}
                >
                  <option value="beginner">🌱 Beginner</option>
                  <option value="intermediate">🌿 Intermediate</option>
                  <option value="advanced">🌳 Advanced</option>
                  <option value="expert">🏆 Expert</option>
                </select>
              </div>

              {!teachingMode ? (
                <button onClick={startTeachingMode} className="action-button">
                  🎯 Start Learning Session
                </button>
              ) : (
                <div className="teaching-session">
                  <div className="lesson-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${teachingProgress}%` }}
                      ></div>
                    </div>
                    <span>{teachingProgress}% Complete</span>
                  </div>
                  
                  <div className="current-lesson">
                    <p>{currentLesson}</p>
                  </div>
                  
                  <div className="lesson-controls">
                    <button onClick={() => setTeachingProgress(Math.min(100, teachingProgress + 20))}>
                      ➡️ Next Step
                    </button>
                    <button onClick={() => setTeachingMode(false)}>
                      ⏹️ End Session
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="teaching-topics">
              <h4>📚 Available Topics</h4>
              <div className="topics-list">
                <div className="topic-item">🏠 Basic Base Building</div>
                <div className="topic-item">🛡️ Defensive Strategies</div>
                <div className="topic-item">💰 Resource Management</div>
                <div className="topic-item">🔧 Advanced Techniques</div>
                <div className="topic-item">🎨 Creative Designs</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'research' && (
          <div className="research-tab">
            <div className="research-controls">
              <h4>🔍 Web Research for New Ideas</h4>
              
              <div className="control-group">
                <input
                  type="text"
                  placeholder="Search for base designs, strategies..."
                  value={researchQuery}
                  onChange={(e) => setResearchQuery(e.target.value)}
                  className="research-input"
                />
                <button
                  onClick={startWebResearch}
                  disabled={isResearching}
                  className="action-button"
                >
                  {isResearching ? '🔄 Researching...' : '🔍 Research'}
                </button>
              </div>
            </div>

            <div className="research-results">
              <h4>📋 Research Results</h4>
              {researchResults.map((result, index) => (
                <div key={index} className="research-result-item">
                  <div className="result-title">{result.title}</div>
                  <div className="result-summary">{result.summary}</div>
                  <button className="learn-from-result">📖 Learn from This</button>
                </div>
              ))}
            </div>

            <div className="trending-ideas">
              <h4>🔥 Trending Ideas</h4>
              <div className="ideas-list">
                <div className="idea-item">🏰 Castle-style Compounds</div>
                <div className="idea-item">🌀 Spiral Defense Towers</div>
                <div className="idea-item">🕳️ Underground Bunkers</div>
                <div className="idea-item">🌉 Bridge Connections</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="models-tab">
            <div className="model-management">
              <h4>💾 Model Management</h4>
              
              <div className="control-group">
                <label>Model Path:</label>
                <input
                  type="text"
                  value={modelPath}
                  onChange={(e) => setModelPath(e.target.value)}
                  placeholder="learned_base_ai_model"
                />
              </div>

              <div className="model-actions">
                <button onClick={saveLearningModel} className="action-button">
                  💾 Save Model
                </button>
                <button onClick={loadLearningModel} className="action-button">
                  📂 Load Model
                </button>
              </div>
            </div>

            <div className="knowledge-sharing">
              <h4>🤝 Knowledge Sharing</h4>
              
              <div className="control-group">
                <label>Knowledge File:</label>
                <input
                  type="text"
                  value={knowledgePath}
                  onChange={(e) => setKnowledgePath(e.target.value)}
                  placeholder="path/to/knowledge.json"
                />
              </div>

              <div className="sharing-actions">
                <button onClick={exportKnowledge} className="action-button">
                  📤 Export Knowledge
                </button>
                <button onClick={importKnowledge} className="action-button">
                  📥 Import Knowledge
                </button>
              </div>
            </div>

            <div className="model-info">
              <h4>ℹ️ Model Information</h4>
              <div className="info-grid">
                <div className="info-item">
                  <span>GPU Acceleration:</span>
                  <span>✅ RTX 3090 Ti</span>
                </div>
                <div className="info-item">
                  <span>Memory Usage:</span>
                  <span>128GB Available</span>
                </div>
                <div className="info-item">
                  <span>Processing Threads:</span>
                  <span>16 Cores</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
