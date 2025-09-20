import { expect } from 'chai';
import MLIntegration from '../src/ai/ml/MLIntegration.js';

describe('ML Integration', () => {
    let mlIntegration;
    
    beforeEach(() => {
        // Create a new instance with test configuration
        mlIntegration = new MLIntegration({
            agentOptions: {
                learningRate: 0.1,
                explorationRate: 0.2,
                minExploration: 0.01
            },
            learningEnabled: true
        });
    });
    
    describe('Initialization', () => {
        it('should initialize all components', () => {
            expect(mlIntegration.agent).to.exist;
            expect(mlIntegration.patternRecognizer).to.exist;
            expect(mlIntegration.defenseScorer).to.exist;
        });
        
        it('should have default metrics', () => {
            expect(mlIntegration.metrics).to.have.property('totalEpisodes', 0);
            expect(mlIntegration.metrics).to.have.property('averageReward', 0);
        });
    });
    
    describe('State Processing', () => {
        const testState = {
            baseLayout: {
                grid: Array(8).fill().map(() => Array(8).fill(null)),
                buildings: [],
                resources: { wood: 1000, stone: 500, metal: 100 }
            },
            player: {
                health: 100,
                position: { x: 0, y: 0, z: 0 }
            },
            time: {
                day: 1,
                hour: 12
            }
        };
        
        it('should process a game state', () => {
            const result = mlIntegration.processState(testState);
            
            expect(result).to.have.property('action');
            expect(result).to.have.property('patternAnalysis');
            expect(result).to.have.property('defenseAnalysis');
            expect(result).to.have.property('recommendations');
        });
        
        it('should update history after processing', () => {
            const initialHistoryLength = mlIntegration.history.length;
            mlIntegration.processState(testState);
            
            expect(mlIntegration.history.length).to.equal(initialHistoryLength + 1);
            expect(mlIntegration.history[mlIntegration.history.length - 1].state).to.equal(testState);
        });
    });
    
    describe('Learning', () => {
        const testStates = [
            {
                state: {
                    baseLayout: { grid: Array(8).fill().map(() => Array(8).fill(null)) },
                    player: { health: 100 },
                    time: { day: 1, hour: 12 }
                },
                action: { type: 'place', building: 'foundation', x: 4, y: 0, z: 4 },
                reward: 1.0,
                nextState: {
                    baseLayout: { grid: Array(8).fill().map(() => Array(8).fill(null)) },
                    player: { health: 100 },
                    time: { day: 1, hour: 12 }
                },
                done: false
            }
        ];
        
        it('should learn from experiences', () => {
            const initialAverage = mlIntegration.metrics.averageReward;
            
            // Train on a batch of experiences
            const result = mlIntegration.trainOnBatch(testStates);
            
            expect(result).to.have.property('loss');
            expect(result).to.have.property('batchSize', 1);
            
            // Metrics should be updated
            expect(mlIntegration.metrics.averageReward).to.not.equal(initialAverage);
        });
        
        it('should evaluate the current policy', () => {
            const evaluation = mlIntegration.evaluate();
            
            expect(evaluation).to.have.property('averageReward');
            expect(evaluation).to.have.property('successRate');
            expect(evaluation).to.have.property('averageSteps');
        });
    });
    
    describe('Serialization', () => {
        it('should serialize and deserialize correctly', () => {
            // Process a state to populate history and metrics
            const testState = {
                baseLayout: { grid: Array(8).fill().map(() => Array(8).fill(null)) },
                player: { health: 100 },
                time: { day: 1, hour: 12 }
            };
            
            mlIntegration.processState(testState);
            
            // Serialize
            const serialized = JSON.stringify(mlIntegration.toJSON());
            const parsed = JSON.parse(serialized);
            
            // Deserialize
            const deserialized = MLIntegration.fromJSON(parsed);
            
            // Verify components were restored
            expect(deserialized.agent).to.exist;
            expect(deserialized.patternRecognizer).to.exist;
            expect(deserialized.defenseScorer).to.exist;
            
            // Verify metrics were restored
            expect(deserialized.metrics.totalEpisodes).to.equal(mlIntegration.metrics.totalEpisodes);
            expect(deserialized.learningEnabled).to.equal(mlIntegration.learningEnabled);
        });
    });
});
