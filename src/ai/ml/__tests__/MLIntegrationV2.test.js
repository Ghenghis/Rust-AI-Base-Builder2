import MLIntegrationV2 from '../MLIntegrationV2.js';
import QLearningAgentV3 from '../reinforcement-learning/QLearningAgentV3.js';
import BasePatternRecognizer from '../pattern-recognition/BasePatternRecognizer.js';
import DefenseScorer from '../defense/DefenseScorer.js';

describe('MLIntegrationV2', () => {
  let mlIntegration;
  
  beforeEach(() => {
    // Mock the dependencies
    const mockAgent = {
      selectAction: jest.fn(),
      updateQValue: jest.fn().mockReturnValue(0.1),
      toJSON: jest.fn().mockReturnValue({ version: '3.0.0' })
    };
    
    const mockPatternRecognizer = {
      analyzeBase: jest.fn().mockReturnValue({
        score: 0.8,
        matches: [{ name: 'honeycomb', similarity: 0.85 }]
      }),
      toJSON: jest.fn().mockReturnValue({ patterns: [] })
    };
    
    const mockDefenseScorer = {
      scoreBaseDefense: jest.fn().mockReturnValue({
        overallScore: 75,
        vulnerabilities: [
          { severity: 'high', message: 'Weak wall on north side' }
        ]
      }),
      toJSON: jest.fn().mockReturnValue({ weights: {} })
    };
    
    // Create instance with mocked dependencies
    mlIntegration = new MLIntegrationV2({
      agent: mockAgent,
      patternRecognizer: mockPatternRecognizer,
      defenseScorer: mockDefenseScorer
    });
  });
  
  describe('processState', () => {
    it('should process game state and return recommendations', () => {
      const gameState = {
        baseLayout: { walls: [], doors: [], turrets: [] },
        player: { resources: { wood: 100, stone: 200 } },
        environment: { time: 12, weather: 'clear' }
      };
      
      const result = mlIntegration.processState(gameState);
      
      expect(result).toHaveProperty('action');
      expect(result).toHaveProperty('patternAnalysis');
      expect(result).toHaveProperty('defenseAnalysis');
      expect(result).toHaveProperty('recommendations');
      expect(result.recommendations.length).toBeGreaterThan(0);
    });
    
    it('should handle errors during processing', () => {
      // Force an error in pattern recognition
      mlIntegration.patternRecognizer.analyzeBase.mockImplementation(() => {
        throw new Error('Pattern analysis failed');
      });
      
      const gameState = { baseLayout: {} };
      const result = mlIntegration.processState(gameState);
      
      expect(result.error).toBeDefined();
      expect(result.recommendations[0].type).toBe('ERROR');
    });
  });
  
  describe('learn', () => {
    it('should update Q-values based on experience', () => {
      const experience = {
        state: { baseLayout: {} },
        action: { type: 'place', building: 'wall', x: 10, z: 10 },
        reward: 1.0,
        nextState: { baseLayout: {} },
        done: false
      };
      
      const tdError = mlIntegration.learn(experience);
      
      expect(mlIntegration.agent.updateQValue).toHaveBeenCalled();
      expect(typeof tdError).toBe('number');
    });
    
    it('should not update when learning is disabled', () => {
      mlIntegration.setLearningEnabled(false);
      const tdError = mlIntegration.learn({
        state: {},
        action: {},
        reward: 1,
        nextState: {},
        done: false
      });
      
      expect(tdError).toBe(0);
      expect(mlIntegration.agent.updateQValue).not.toHaveBeenCalled();
    });
  });
  
  describe('serialization', () => {
    it('should serialize and deserialize correctly', () => {
      const json = mlIntegration.toJSON();
      const deserialized = MLIntegrationV2.fromJSON(json);
      
      expect(deserialized).toBeInstanceOf(MLIntegrationV2);
      expect(mlIntegration.agent.toJSON).toHaveBeenCalled();
      expect(mlIntegration.patternRecognizer.toJSON).toHaveBeenCalled();
      expect(mlIntegration.defenseScorer.toJSON).toHaveBeenCalled();
    });
  });
  
  describe('recommendations', () => {
    it('should prioritize critical recommendations', () => {
      mlIntegration.defenseScorer.scoreBaseDefense.mockReturnValue({
        overallScore: 30,
        vulnerabilities: [
          { severity: 'critical', message: 'Core exposed' },
          { severity: 'low', message: 'Minor wall weakness' }
        ]
      });
      
      const result = mlIntegration.processState({ baseLayout: {} });
      const priorities = result.recommendations.map(r => r.priority);
      
      expect(priorities[0]).toBe('CRITICAL');
      expect(priorities[priorities.length - 1]).toBe('LOW');
    });
  });
});
