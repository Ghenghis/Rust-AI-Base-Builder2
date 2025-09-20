import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../Store';

interface AIRecommendation {
  type: string;
  confidence: number;
  reasoning: string;
  structures?: string[];
}

interface AIPanelProps {
  websocketConnection?: WebSocket;
}

export const AIPanel: React.FC<AIPanelProps> = ({ websocketConnection }) => {
  const [aiConnected, setAiConnected] = useState(false);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [defenseScore, setDefenseScore] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const canvasModels = useSelector((state: RootState) => state.canvasModelsArray.canvas_models_array);
  
  useEffect(() => {
    if (websocketConnection) {
      websocketConnection.onopen = () => {
        setAiConnected(true);
        console.log('🧠 AI System Connected');
      };
      
      websocketConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleAIResponse(data);
        } catch (error) {
          console.error('AI Response Error:', error);
        }
      };
      
      websocketConnection.onclose = () => {
        setAiConnected(false);
        console.log('🔌 AI System Disconnected');
      };
    }
  }, [websocketConnection]);
  
  const handleAIResponse = (data: any) => {
    switch (data.type) {
      case 'base_analysis':
        handleBaseAnalysisResponse(data);
        break;
      case 'intelligent_base_design':
        handleIntelligentDesignResponse(data);
        break;
      case 'placement_optimization':
        handlePlacementOptimizationResponse(data);
        break;
    }
    setIsAnalyzing(false);
  };

  const handleBaseAnalysisResponse = (data: any) => {
    if (data.defense_analysis) {
      setDefenseScore(data.defense_analysis.score || 0);
    }
    if (data.improvement_suggestions) {
      setRecommendations(data.improvement_suggestions.map((suggestion: string) => ({
        type: 'improvement',
        confidence: 0.8,
        reasoning: suggestion,
      })));
    }
  };

  const handleIntelligentDesignResponse = (data: any) => {
    if (data.recommendation) {
      setRecommendations([{
        type: 'design',
        confidence: data.recommendation.confidence || 0.7,
        reasoning: data.recommendation.reasoning || 'AI recommendation',
        structures: data.recommendation.recommended_structures,
      }]);
    }
  };

  const handlePlacementOptimizationResponse = (data: any) => {
    setRecommendations([{
      type: 'placement',
      confidence: data.confidence || 0.8,
      reasoning: data.reasoning || 'Optimal placement suggestion',
    }]);
  };
  
  const requestBaseAnalysis = () => {
    if (!websocketConnection || !aiConnected) return;
    
    setIsAnalyzing(true);
    
    const gridData = convertModelsToGrid();
    const baseFeatures = extractBaseFeatures();
    
    sendAnalysisRequest(gridData, baseFeatures);
  };

  const convertModelsToGrid = () => {
    const gridData = Array(8).fill(null).map(() => Array(8).fill(0));
    
    canvasModels.forEach((model: any) => {
      if (model.position) {
        const gridX = Math.floor(model.position.x / 3) % 8;
        const gridZ = Math.floor(model.position.z / 3) % 8;
        
        // Simplified conditional - check if position is within grid bounds
        const isValidX = gridX >= 0 && gridX < 8;
        const isValidZ = gridZ >= 0 && gridZ < 8;
        
        if (isValidX && isValidZ) {
          gridData[gridX][gridZ] = 1;
        }
      }
    });
    
    return gridData;
  };

  const extractBaseFeatures = () => {
    return {
      foundation_count: canvasModels.filter((m: any) => m.type?.includes('foundation')).length,
      wall_count: canvasModels.filter((m: any) => m.type?.includes('wall')).length,
      turret_count: canvasModels.filter((m: any) => m.type?.includes('turret')).length,
      material_quality: 0.7, // Default to stone/metal
      honeycomb_layers: 1,
    };
  };

  const sendAnalysisRequest = (gridData: number[][], baseFeatures: any) => {
    if (websocketConnection) {
      websocketConnection.send(JSON.stringify({
        type: 'analyze_base',
        base_data: {
          grid: gridData,
          features: baseFeatures,
        },
      }));
    }
  };
  
  const requestSmartRecommendation = () => {
    if (!websocketConnection || !aiConnected) return;
    
    setIsAnalyzing(true);
    
    websocketConnection.send(JSON.stringify({
      type: 'request_base_design',
      session_id: 'user_' + Date.now(),
      data: {
        player_level: 'intermediate',
        resources: { wood: 500, stone: 1000, metal: 200 },
        threat_level: 'medium',
        group_size: 2,
      },
    }));
  };
  
  const getDefenseRating = (score: number) => {
    if (score >= 80) return { text: 'Excellent', color: '#4CAF50' };
    if (score >= 60) return { text: 'Good', color: '#8BC34A' };
    if (score >= 40) return { text: 'Fair', color: '#FF9800' };
    if (score >= 20) return { text: 'Poor', color: '#FF5722' };
    return { text: 'Vulnerable', color: '#F44336' };
  };
  
  const rating = getDefenseRating(defenseScore);
  
  return (
    <div className="ai-panel" style={{
      position: 'fixed',
      top: '80px',
      right: '20px',
      width: '320px',
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      border: '1px solid #444',
      borderRadius: '8px',
      padding: '16px',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      zIndex: 1000,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: aiConnected ? '#4CAF50' : '#F44336',
          marginRight: '8px',
        }} />
        <h3 style={{ margin: 0, fontSize: '16px' }}>🧠 AI Assistant</h3>
      </div>
      
      {!aiConnected && (
        <div style={{ color: '#FF5722', marginBottom: '12px' }}>
          AI System Offline - Check WebSocket connection
        </div>
      )}
      
      {aiConnected && (
        <>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Defense Score:</span>
              <span style={{ color: rating.color, fontWeight: 'bold' }}>
                {defenseScore.toFixed(0)}/100 ({rating.text})
              </span>
            </div>
            
            <div style={{ 
              width: '100%', 
              height: '4px', 
              backgroundColor: '#333',
              borderRadius: '2px',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${defenseScore}%`,
                height: '100%',
                backgroundColor: rating.color,
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <button
              onClick={requestBaseAnalysis}
              disabled={isAnalyzing}
              style={{
                width: '100%',
                padding: '8px',
                backgroundColor: isAnalyzing ? '#666' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                marginBottom: '8px',
              }}
            >
              {isAnalyzing ? '🔄 Analyzing...' : '🔍 Analyze Base'}
            </button>
            
            <button
              onClick={requestSmartRecommendation}
              disabled={isAnalyzing}
              style={{
                width: '100%',
                padding: '8px',
                backgroundColor: isAnalyzing ? '#666' : '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isAnalyzing ? 'not-allowed' : 'pointer',
              }}
            >
              {isAnalyzing ? '🔄 Thinking...' : '💡 Get AI Recommendation'}
            </button>
          </div>
          
          {recommendations.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>🎯 AI Recommendations:</h4>
              {recommendations.map((rec, index) => (
                <div key={index} style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  padding: '8px',
                  borderRadius: '4px',
                  marginBottom: '8px',
                  fontSize: '12px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>
                      {rec.type}
                    </span>
                    <span style={{ color: '#4CAF50' }}>
                      {(rec.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div>{rec.reasoning}</div>
                  {rec.structures && (
                    <div style={{ marginTop: '4px', fontSize: '11px', color: '#ccc' }}>
                      Structures: {rec.structures.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
