import React, { useState, useEffect } from 'react';
import './ai-assistant.css';

interface Model {
  name: string;
  type: string;
  performance: number;
  samples: number;
  stable: boolean;
  shared: boolean;
}

interface ModelManagerPanelProps {
  websocketConnection?: WebSocket;
}

export const ModelManagerPanel: React.FC<ModelManagerPanelProps> = ({ websocketConnection }) => {
  const [isMinimized, setIsMinimized] = useState(true);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  
  useEffect(() => {
    if (websocketConnection) {
      websocketConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      };
      
      // Load model database on mount
      loadModelDatabase();
    }
  }, [websocketConnection]);
  
  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'model_database_response':
        handleModelDatabaseResponse(data);
        break;
      case 'model_created':
        handleModelCreated(data);
        break;
      case 'model_trained':
        handleModelTrained(data);
        break;
      case 'model_exported':
        handleModelExported(data);
        break;
      case 'model_imported':
        handleModelImported(data);
        break;
    }
  };

  const handleModelDatabaseResponse = (data: any) => {
    setModels(data.models || []);
  };

  const handleModelCreated = (data: any) => {
    if (data.result?.success) {
      loadModelDatabase(); // Refresh list
    }
  };

  const handleModelTrained = (data: any) => {
    setIsTraining(false);
    setTrainingProgress(0);
    if (data.result?.success) {
      loadModelDatabase(); // Refresh to show updated performance
    }
  };

  const handleModelExported = (data: any) => {
    if (data.result?.success) {
      alert(`Model exported to: ${data.result.export_path}`);
    }
  };

  const handleModelImported = (data: any) => {
    if (data.result?.success) {
      loadModelDatabase(); // Refresh list
      alert(`Model imported: ${data.result.model_name}`);
    }
  };
  
  const loadModelDatabase = () => {
    if (!websocketConnection) return;
    
    websocketConnection.send(JSON.stringify({
      type: 'get_model_database'
    }));
  };
  
  const createNewModel = () => {
    const modelName = prompt('Enter model name:');
    const modelType = prompt('Enter model type (spatial_pattern, defense_optimizer, etc.):');
    
    // Validate inputs before proceeding
    const hasValidInputs = modelName && modelType;
    const hasConnection = websocketConnection !== undefined;
    
    if (!hasValidInputs || !hasConnection) return;
    
    websocketConnection.send(JSON.stringify({
      type: 'create_model',
      model_name: modelName,
      model_type: modelType,
      description: `User-created ${modelType} model`
    }));
  };
  
  const trainModel = (modelName: string) => {
    if (!websocketConnection) return;
    
    setIsTraining(true);
    setTrainingProgress(0);
    
    websocketConnection.send(JSON.stringify({
      type: 'train_model',
      model_name: modelName
    }));
    
    // Simulate training progress
    const progressInterval = setInterval(() => {
      setTrainingProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };
  
  const exportModel = (modelName: string) => {
    if (!websocketConnection) return;
    
    websocketConnection.send(JSON.stringify({
      type: 'export_model',
      model_name: modelName
    }));
  };
  
  const importModel = () => {
    const filePath = prompt('Enter path to model file (.zip):');
    if (!filePath || !websocketConnection) return;
    
    websocketConnection.send(JSON.stringify({
      type: 'import_model',
      import_path: filePath
    }));
  };
  
  const getModelTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'spatial_pattern': '#4CAF50',
      'defense_optimizer': '#FF5722',
      'efficiency_predictor': '#2196F3',
      'placement_suggester': '#FF9800',
      'base_classifier': '#9C27B0',
      'raid_predictor': '#F44336',
      'user_behavior': '#607D8B',
      'structure_relationship': '#795548'
    };
    return colors[type] || '#666';
  };
  
  if (isMinimized) {
    return (
      <div 
        className="ai-assistant-minimized" 
        style={{ top: '20vh', right: '41vw' }}
        onClick={() => setIsMinimized(false)}
      >
        🎯 Models
        <div className="suggestion-count">{models.length}</div>
      </div>
    );
  }
  
  return (
    <div 
      className="ai-assistant-panel"
      style={{ 
        top: '20vh', 
        right: '41vw',
        width: '18vw',
        height: '50vh'
      }}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-title">🎯 Model Manager</div>
        <div className="ai-controls">
          <button className="ai-btn-small" onClick={() => setIsMinimized(true)}>−</button>
        </div>
      </div>
      
      {/* Model Creation */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <button className="ai-btn-action" onClick={createNewModel}>
          ➕ Create New Model
        </button>
      </div>
      
      {/* Import/Export */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button 
            className="ai-btn-action" 
            style={{ flex: 1, fontSize: '9px' }}
            onClick={importModel}
          >
            📥 Import
          </button>
          <button 
            className="ai-btn-action" 
            style={{ flex: 1, fontSize: '9px' }}
            onClick={() => selectedModel && exportModel(selectedModel)}
            disabled={!selectedModel}
          >
            📤 Export
          </button>
        </div>
      </div>
      
      {/* Training Progress */}
      {isTraining && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid black' }}>
          <div style={{ fontSize: '11px', marginBottom: '4px' }}>
            🎯 Training model... {trainingProgress}%
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${trainingProgress}%`, backgroundColor: '#2196F3' }} 
            />
          </div>
        </div>
      )}
      
      {/* Model List */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div className="suggestions-header">
          🧠 Available Models ({models.length})
        </div>
        <div className="suggestions-list">
          {models.map((model, index) => (
            <div 
              key={index} 
              className={`suggestion-item ${selectedModel === model.name ? 'selected' : ''}`}
              onClick={() => setSelectedModel(model.name)}
              style={{ 
                cursor: 'pointer',
                backgroundColor: selectedModel === model.name ? 'rgba(33, 150, 243, 0.2)' : undefined
              }}
            >
              <div className="suggestion-header">
                <span className="suggestion-type">{model.name}</span>
                <div 
                  className="priority-indicator"
                  style={{ backgroundColor: getModelTypeColor(model.type) }}
                />
              </div>
              <div className="suggestion-content">
                <div style={{ fontSize: '10px', color: '#666' }}>
                  Type: {model.type}
                </div>
                <div style={{ fontSize: '10px', color: '#666' }}>
                  Performance: {(model.performance * 100).toFixed(1)}%
                </div>
                <div style={{ fontSize: '10px', color: '#666' }}>
                  Samples: {model.samples}
                </div>
                <div style={{ fontSize: '9px', marginTop: '2px' }}>
                  {model.stable && <span style={{ color: '#4CAF50' }}>✓ Stable</span>}
                  {model.shared && <span style={{ color: '#2196F3', marginLeft: '4px' }}>🌐 Shared</span>}
                </div>
              </div>
              <div className="suggestion-actions">
                <button 
                  className="ai-btn-apply"
                  onClick={(e) => {
                    e.stopPropagation();
                    trainModel(model.name);
                  }}
                  style={{ fontSize: '8px' }}
                >
                  🎯 Train
                </button>
                <button 
                  className="ai-btn-dismiss"
                  onClick={(e) => {
                    e.stopPropagation();
                    exportModel(model.name);
                  }}
                  style={{ fontSize: '8px' }}
                >
                  📤
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="ai-btn-action">🔄 Refresh Models</button>
        <button className="ai-btn-action">📊 Performance Stats</button>
      </div>
    </div>
  );
};
