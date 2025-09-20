/**
 * MLIntegration - Central integration point for all ML components
 * Coordinates between Q-Learning, pattern recognition, and defense scoring
 */

import QLearningAgent from './reinforcement-learning/QLearningAgentV2.js';
import BasePatternRecognizer from './pattern-recognition/BasePatternRecognizer.js';
import DefenseScorer from './defense/DefenseScorer.js';

export class MLIntegration {
    constructor(options = {}) {
        // Initialize components with configuration
        this.agent = new QLearningAgent(options.agentOptions || {});
        this.patternRecognizer = new BasePatternRecognizer(options.patternOptions || {});
        this.defenseScorer = new DefenseScorer(options.defenseOptions || {});
        
        // State tracking
        this.currentState = null;
        this.history = [];
        this.learningEnabled = options.learningEnabled !== false;
        
        // Performance metrics
        this.metrics = {
            totalEpisodes: 0,
            averageReward: 0,
            lastUpdate: Date.now()
        };
    }
    
    //#region Core Methods
    
    /**
     * Process a game state and return recommendations
     */
    processState(gameState) {
        this.currentState = gameState;
        
        // 1. Analyze base patterns
        const patternAnalysis = this.patternRecognizer.analyzeBase(gameState.baseLayout);
        
        // 2. Score defense
        const defenseAnalysis = this.defenseScorer.scoreBaseDefense(gameState.baseLayout);
        
        // 3. Get action from Q-Learning agent
        const action = this.agent.selectAction({
            ...gameState,
            patternScore: patternAnalysis.score,
            defenseScore: defenseAnalysis.overallScore
        });
        
        // 4. Generate recommendations
        const recommendations = this.generateRecommendations(
            patternAnalysis,
            defenseAnalysis,
            action
        );
        
        // 5. Track history
        this.history.push({
            timestamp: Date.now(),
            state: gameState,
            action,
            patternAnalysis,
            defenseAnalysis,
            recommendations
        });
        
        // 6. Update metrics
        this.updateMetrics();
        
        return {
            action,
            patternAnalysis,
            defenseAnalysis,
            recommendations
        };
    }
    
    /**
     * Update the model with new experience
     */
    learn(experience) {
        if (!this.learningEnabled) return;
        
        const { previousState, action, reward, nextState, done = false } = experience;
        
        // Add pattern and defense scores to states
        const enhancedStates = this._enhanceStatesWithScores(previousState, nextState);
        
        // Update Q-learning agent
        const tdError = this.agent.updateQValue(
            enhancedStates.previous,
            action,
            reward,
            enhancedStates.next,
            done
        );
        
        // Update metrics
        this._updateLearningMetrics(reward, done);
        
        return tdError;
    }
    
    _enhanceStatesWithScores(previousState, nextState) {
        const prevPatternScore = this.patternRecognizer.analyzeBase(previousState.baseLayout).score;
        const nextPatternScore = this.patternRecognizer.analyzeBase(nextState.baseLayout).score;
        
        const prevDefenseScore = this.defenseScorer.scoreBaseDefense(previousState.baseLayout).overallScore;
        const nextDefenseScore = this.defenseScorer.scoreBaseDefense(nextState.baseLayout).overallScore;
        
        return {
            previous: {
                ...previousState,
                patternScore: prevPatternScore,
                defenseScore: prevDefenseScore
            },
            next: {
                ...nextState,
                patternScore: nextPatternScore,
                defenseScore: nextDefenseScore
            }
        };
    }
    
    _updateLearningMetrics(reward, done) {
        this.metrics.totalEpisodes += done ? 1 : 0;
        this.metrics.averageReward = this.metrics.averageReward * 0.9 + reward * 0.1;
    }
    
    //#endregion
    
    //#region Recommendation Engine
    
    generateRecommendations(patternAnalysis, defenseAnalysis, action) {
        const recommendations = [];
        
        // Add pattern-based recommendations
        if (patternAnalysis.matches.length > 0) {
            const bestMatch = patternAnalysis.matches[0];
            recommendations.push({
                type: 'PATTERN',
                priority: 'high',
                message: `Base matches "${bestMatch.name}" pattern (${Math.round(bestMatch.similarity * 100)}% match)`,
                details: this.patternRecognizer.knownPatterns.get(bestMatch.name)?.description
            });
        }
        
        // Add defense recommendations
        if (defenseAnalysis.vulnerabilities.length > 0) {
            defenseAnalysis.vulnerabilities.forEach(vuln => {
                recommendations.push({
                    type: 'DEFENSE',
                    priority: vuln.severity.toUpperCase(),
                    message: vuln.message,
                    details: `Defense score: ${Math.round(defenseAnalysis.overallScore * 100)}/100`
                });
            });
        }
        
        // Add action-specific recommendations
        const actionRecommendation = this.getActionRecommendation(action);
        if (actionRecommendation) {
            recommendations.push({
                type: 'ACTION',
                priority: 'medium',
                ...actionRecommendation
            });
        }
        
        // Sort by priority (critical > high > medium > low)
        const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        return recommendations.sort((a, b) => 
            priorityOrder[a.priority] - priorityOrder[b.priority]
        );
    }
    
    getActionRecommendation(action) {
        // Implementation would provide recommendations based on the selected action
        if (action.type === 'place') {
            return {
                message: `Consider placing a ${action.building} at (${action.x}, ${action.z})`,
                details: 'This position was selected based on optimal defense patterns.'
            };
        }
        return null;
    }
    
    //#endregion
    
    //#region Training & Evaluation
    
    /**
     * Train the model on a batch of experiences
     */
    trainOnBatch(trainingConfig) {
        const { experiences, batchSize = 32 } = trainingConfig;
        
        if (!this.learningEnabled) return { loss: 0 };
        
        const batch = this._sampleBatch(experiences, batchSize);
        const totalLoss = this._processBatch(batch);
        
        return {
            loss: batch.length > 0 ? Math.sqrt(totalLoss / batch.length) : 0,
            batchSize: batch.length
        };
    }
    
    _sampleBatch(experiences, batchSize) {
        const batch = [];
        const sampleSize = Math.min(batchSize, experiences.length);
        
        for (let i = 0; i < sampleSize; i++) {
            const exp = experiences[Math.floor(Math.random() * experiences.length)];
            batch.push(exp);
        }
        
        return batch;
    }
    
    _processBatch(batch) {
        let totalLoss = 0;
        
        for (const exp of batch) {
            const tdError = this.learn({
                previousState: exp.state,
                action: exp.action,
                reward: exp.reward,
                nextState: exp.nextState,
                done: exp.done
            });
            
            totalLoss += tdError * tdError; // MSE
        }
        
        return totalLoss;
    }
    
    /**
     * Evaluate the current policy
     */
    evaluate(numEpisodes = 10) {
        // Implementation would run evaluation episodes and return metrics
        return {
            averageReward: this.metrics.averageReward,
            successRate: 0, // Implementation would track successful episodes
            averageSteps: 0, // Implementation would track steps per episode
            timestamp: Date.now()
        };
    }
    
    //#endregion
    
    //#region Utility Methods
    
    updateMetrics() {
        const now = Date.now();
        const timeDiff = now - this.metrics.lastUpdate;
        
        // Update metrics periodically
        if (timeDiff > 60000) { // Every minute
            // Implementation would update various metrics
            this.metrics.lastUpdate = now;
        }
    }
    
    reset() {
        this.history = [];
        this.metrics = {
            totalEpisodes: 0,
            averageReward: 0,
            lastUpdate: Date.now()
        };
    }
    
    //#endregion
    
    //#region Serialization
    
    toJSON() {
        return {
            agent: this.agent.toJSON(),
            patternRecognizer: this.patternRecognizer.toJSON(),
            defenseScorer: this.defenseScorer.toJSON(),
            metrics: this.metrics,
            learningEnabled: this.learningEnabled
        };
    }
    
    static fromJSON(json) {
        const integration = new MLIntegration({
            learningEnabled: json.learningEnabled
        });
        
        // Restore components from JSON
        integration.agent = QLearningAgent.fromJSON(json.agent);
        integration.patternRecognizer = BasePatternRecognizer.fromJSON(json.patternRecognizer);
        integration.defenseScorer = DefenseScorer.fromJSON(json.defenseScorer);
        
        // Restore metrics
        integration.metrics = { ...json.metrics };
        
        return integration;
    }
    
    //#endregion
}

export default MLIntegration;
