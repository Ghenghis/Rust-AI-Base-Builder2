import React, { useState, useEffect } from 'react';
import './smart-panels.css';

interface ModelInfo {
  name: string;
  formats: string[];
  size_mb: number;
  created_at: string;
}

interface ConversionResult {
  model_name: string;
  target_formats: string[];
  conversions: Record<string, any>;
  success: boolean;
  timestamp: string;
}

interface ModelConverterPanelProps {
  websocketConnection?: WebSocket;
}

export const ModelConverterPanel: React.FC<ModelConverterPanelProps> = ({ 
  websocketConnection 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 400 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Model converter state
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [targetFormats, setTargetFormats] = useState<string[]>(['savedmodel']);
  const [isConverting, setIsConverting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [conversionResults, setConversionResults] = useState<ConversionResult | null>(null);
  const [exportResults, setExportResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'convert' | 'export' | 'models' | 'share'>('convert');

  const availableFormats = [
    { id: 'savedmodel', name: 'TensorFlow SavedModel', description: 'Production TensorFlow format' },
    { id: 'tfjs', name: 'TensorFlow.js', description: 'Browser-compatible format' },
    { id: 'onnx', name: 'ONNX', description: 'Cross-platform format' },
    { id: 'custom', name: 'Rust Base Builder', description: 'Custom format with metadata' }
  ];

  // Load models on component mount
  useEffect(() => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      loadModels();
    }
  }, [websocketConnection]);

  // WebSocket message handler
  useEffect(() => {
    if (!websocketConnection) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'modelsList':
            setModels(data.data.local_models || []);
            break;
          case 'modelConverted':
            setConversionResults(data.data);
            setIsConverting(false);
            if (data.data.success) {
              loadModels(); // Refresh models list
            }
            break;
          case 'modelExported':
            setExportResults(data.data);
            setIsExporting(false);
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    websocketConnection.addEventListener('message', handleMessage);
    return () => websocketConnection.removeEventListener('message', handleMessage);
  }, [websocketConnection]);

  const loadModels = () => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      websocketConnection.send(JSON.stringify({
        type: 'listModels',
        data: {}
      }));
    }
  };

  const handleConvertModel = () => {
    if (!selectedModel || targetFormats.length === 0) {
      alert('Please select a model and at least one target format');
      return;
    }

    setIsConverting(true);
    setConversionResults(null);

    sendWebSocketMessage('convertModel', {
      modelName: selectedModel,
      targetFormats: targetFormats
    });
  };

  const handleExportModel = () => {
    if (!selectedModel) {
      alert('Please select a model to export');
      return;
    }

    setIsExporting(true);
    setExportResults(null);

    sendWebSocketMessage('exportModel', {
      modelName: selectedModel
    });
  };

  const sendWebSocketMessage = (type: string, data: any) => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      websocketConnection.send(JSON.stringify({
        type: type,
        data: data
      }));
    }
  };

  const handleFormatToggle = (formatId: string) => {
    setTargetFormats(prev => 
      prev.includes(formatId) 
        ? prev.filter(f => f !== formatId)
        : [...prev, formatId]
    );
  };

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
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

  if (!isVisible) {
    return (
      <button 
        className="smart-panel-toggle"
        onClick={() => setIsVisible(true)}
        style={{ position: 'fixed', right: '20px', top: '450px' }}
      >
        🔄 Model Converter
      </button>
    );
  }

  return (
    <div 
      className="smart-panel model-converter-panel"
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        width: '380px',
        height: '500px'
      }}
    >
      {/* Header */}
      <div 
        className="smart-panel-header"
        onMouseDown={handleMouseDown}
        style={{ cursor: isLocked ? 'default' : 'move' }}
      >
        <div className="smart-panel-title">
          🔄 Model Converter
        </div>
        <div className="smart-panel-controls">
          <button 
            className="smart-panel-btn"
            onClick={() => setIsLocked(!isLocked)}
            title={isLocked ? 'Unlock panel' : 'Lock panel'}
          >
            {isLocked ? '🔒' : '🔓'}
          </button>
          <button 
            className="smart-panel-btn"
            onClick={() => setIsVisible(false)}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="smart-panel-tabs">
        <button 
          className={`smart-tab ${activeTab === 'convert' ? 'active' : ''}`}
          onClick={() => setActiveTab('convert')}
        >
          Convert
        </button>
        <button 
          className={`smart-tab ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          Export
        </button>
        <button 
          className={`smart-tab ${activeTab === 'models' ? 'active' : ''}`}
          onClick={() => setActiveTab('models')}
        >
          Models
        </button>
        <button 
          className={`smart-tab ${activeTab === 'share' ? 'active' : ''}`}
          onClick={() => setActiveTab('share')}
        >
          Share
        </button>
      </div>

      {/* Content */}
      <div className="smart-panel-content">
        {/* Convert Tab */}
        {activeTab === 'convert' && (
          <div className="converter-tab">
            <div className="form-group">
              <label>Select Model:</label>
              <select 
                value={selectedModel} 
                onChange={(e) => setSelectedModel(e.target.value)}
                className="smart-select"
              >
                <option value="">Choose a model...</option>
                {models.map(model => (
                  <option key={model.name} value={model.name}>
                    {model.name} ({model.formats.join(', ')})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Target Formats:</label>
              <div className="format-checkboxes">
                {availableFormats.map(format => (
                  <div key={format.id} className="format-option">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={targetFormats.includes(format.id)}
                        onChange={() => handleFormatToggle(format.id)}
                      />
                      <span className="format-name">{format.name}</span>
                      <small className="format-desc">{format.description}</small>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <button 
              className="smart-btn primary"
              onClick={handleConvertModel}
              disabled={isConverting || !selectedModel || targetFormats.length === 0}
            >
              {isConverting ? '🔄 Converting...' : '🔄 Convert Model'}
            </button>

            {conversionResults && (
              <div className="conversion-results">
                <h4>Conversion Results:</h4>
                <div className={`result-status ${conversionResults.success ? 'success' : 'error'}`}>
                  {conversionResults.success ? '✅ Success' : '❌ Failed'}
                </div>
                {Object.entries(conversionResults.conversions).map(([format, result]) => (
                  <div key={format} className="format-result">
                    <strong>{format}:</strong> 
                    {result.error ? (
                      <span className="error"> ❌ {result.error}</span>
                    ) : (
                      <span className="success"> ✅ {(result.size_bytes / (1024*1024)).toFixed(2)} MB</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Export Tab */}
        {activeTab === 'export' && (
          <div className="export-tab">
            <div className="form-group">
              <label>Select Model to Export:</label>
              <select 
                value={selectedModel} 
                onChange={(e) => setSelectedModel(e.target.value)}
                className="smart-select"
              >
                <option value="">Choose a model...</option>
                {models.map(model => (
                  <option key={model.name} value={model.name}>
                    {model.name} ({model.size_mb.toFixed(2)} MB)
                  </option>
                ))}
              </select>
            </div>

            <div className="export-info">
              <p>📦 Export creates a shareable ZIP package containing:</p>
              <ul>
                <li>All model files and formats</li>
                <li>Metadata and usage instructions</li>
                <li>Compatibility information</li>
                <li>Import instructions</li>
              </ul>
            </div>

            <button 
              className="smart-btn primary"
              onClick={handleExportModel}
              disabled={isExporting || !selectedModel}
            >
              {isExporting ? '📦 Exporting...' : '📦 Export Model'}
            </button>

            {exportResults && (
              <div className="export-results">
                <h4>Export Results:</h4>
                <div className={`result-status ${exportResults.success ? 'success' : 'error'}`}>
                  {exportResults.success ? '✅ Export Successful' : '❌ Export Failed'}
                </div>
                {exportResults.success && (
                  <div className="export-details">
                    <p><strong>File:</strong> {exportResults.file_path}</p>
                    <p><strong>Size:</strong> {(exportResults.size_bytes / (1024*1024)).toFixed(2)} MB</p>
                    <p><strong>Location:</strong> shared_models/</p>
                  </div>
                )}
                {exportResults.error && (
                  <div className="error-details">
                    <p><strong>Error:</strong> {exportResults.error}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Models Tab */}
        {activeTab === 'models' && (
          <div className="models-tab">
            <div className="models-header">
              <h4>Available Models ({models.length})</h4>
              <button className="smart-btn secondary" onClick={loadModels}>
                🔄 Refresh
              </button>
            </div>

            <div className="models-list">
              {models.length === 0 ? (
                <div className="no-models">
                  <p>No models found. Train some models first!</p>
                </div>
              ) : (
                models.map(model => (
                  <div key={model.name} className="model-item">
                    <div className="model-header">
                      <strong>{model.name}</strong>
                      <span className="model-size">{model.size_mb.toFixed(2)} MB</span>
                    </div>
                    <div className="model-formats">
                      Formats: {model.formats.map(format => (
                        <span key={format} className="format-tag">{format}</span>
                      ))}
                    </div>
                    <div className="model-date">
                      Created: {new Date(model.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Share Tab */}
        {activeTab === 'share' && (
          <div className="share-tab">
            <div className="share-info">
              <h4>🌐 Model Sharing</h4>
              <p>Share your trained models with the community!</p>
            </div>

            <div className="sharing-options">
              <div className="share-option">
                <h5>📦 Local Export</h5>
                <p>Export models as ZIP files for manual sharing</p>
                <button className="smart-btn secondary" onClick={() => setActiveTab('export')}>
                  Go to Export
                </button>
              </div>

              <div className="share-option">
                <h5>🔗 Generate Share Link</h5>
                <p>Create shareable links for your models</p>
                <button className="smart-btn secondary" disabled>
                  Coming Soon
                </button>
              </div>

              <div className="share-option">
                <h5>📥 Import Models</h5>
                <p>Import models from other users</p>
                <button className="smart-btn secondary" disabled>
                  Coming Soon
                </button>
              </div>
            </div>

            <div className="community-info">
              <h5>🏆 Community Features</h5>
              <ul>
                <li>Model ratings and reviews</li>
                <li>Performance benchmarks</li>
                <li>Usage statistics</li>
                <li>Version control</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
