/**
 * MLIntegrationV2 - Enhanced ML Integration Layer
 * 
 * Coordinates between Q-Learning, pattern recognition, and defense scoring
 * with improved error handling, type safety, and performance.
 */

import QLearningAgentV3 from './reinforcement-learning/QLearningAgentV3.js';
import BasePatternRecognizer from './pattern-recognition/BasePatternRecognizer.js';
import DefenseScorer from './defense/DefenseScorer.js';

// Type definitions for better code documentation
/**
 * @typedef {Object} GameState
 * @property {Object} baseLayout - The current layout of the base
 * @property {Object} [player] - Player information
 * @property {Object} [environment] - Environment state
 */

/**
 * @typedef {Object} MLMetrics
 * @property {number} totalEpisodes - Total number of episodes processed
 * @property {number} averageReward - Moving average of rewards
 * @property {number} lastUpdate - Timestamp of last metrics update
 * @property {number} totalSteps - Total number of steps taken
 * @property {number} averageLoss - Moving average of training loss
 */

/**
 * @typedef {Object} MLIntegrationOptions
 * @property {Object} [agentOptions] - Options for QLearningAgent
 * @property {Object} [patternOptions] - Options for BasePatternRecognizer
 * @property {Object} [defenseOptions] - Options for DefenseScorer
 * @property {boolean} [learningEnabled=true] - Whether learning is enabled
 * @property {number} [metricsUpdateInterval=60000] - How often to update metrics (ms)
 */

export class MLIntegrationV2 {
    /**
     * Create a new ML Integration instance
     * @param {MLIntegrationOptions} [options={}] - Configuration options
     */
    constructor(options = {}) {
        this.initializeComponents(options);
        this.initializeState(options);
        this.initializeMetrics();
    }

    //#region Initialization
    
    initializeComponents(options) {
        this.agent = new QLearningAgentV3({
            learningRate: 0.1,
            discountFactor: 0.95,
            explorationRate: 1.0,
            explorationDecay: 0.995,
            minExploration: 0.01,
            ...options.agentOptions
        });
        
        this.patternRecognizer = new BasePatternRecognizer({
            minSimilarity: 0.7,
            ...options.patternOptions
        });
        
        this.defenseScorer = new DefenseScorer({
            weights: {
                wallStrength: 0.15,
                airlockQuality: 0.12,
                honeycombing: 0.1,
                turretCoverage: 0.18,
                trapEffectiveness: 0.12,
                chokePoints: 0.15,
                lootProtection: 0.1,
                tcProtection: 0.08
            },
            ...options.defenseOptions
        });
        
        this.learningEnabled = options.learningEnabled ?? true;
        this.metricsUpdateInterval = options.metricsUpdateInterval ?? 60000;
    }
    
    initializeState() {
        this.currentState = null;
        this.history = [];
        this.experienceBuffer = [];
        this.lastExperience = null;
    }
    
    initializeMetrics() {
        this.metrics = {
            totalEpisodes: 0,
            averageReward: 0,
            lastUpdate: Date.now(),
            totalSteps: 0,
            averageLoss: 0,
            lastLoss: 0
        };
    }
    
    //#endregion
    
    //#region Core Methods
    
    /**
     * Process a game state and return recommendations
     * @param {GameState} gameState - Current game state
     * @returns {Object} Analysis and recommendations
     */
    processState(gameState) {
        try {
            this.currentState = gameState;
            
            // 1. Analyze base patterns
            const patternAnalysis = this.analyzePatterns(gameState);
            
            // 2. Score defense
            const defenseAnalysis = this.analyzeDefense(gameState);
            
            // 3. Select action using Q-learning
            const action = this.selectAction(gameState, {
                patternScore: patternAnalysis.score,
                defenseScore: defenseAnalysis.overallScore
            });
            
            // 4. Generate recommendations
            const recommendations = this.generateRecommendations(
                patternAnalysis,
                defenseAnalysis,
                action
            );
            
            // 5. Update history and metrics
            this.updateHistory(gameState, {
                action,
                patternAnalysis,
                defenseAnalysis,
                recommendations
            });
            
            return {
                action,
                patternAnalysis,
                defenseAnalysis,
                recommendations,
                metrics: { ...this.metrics }
            };
        } catch (error) {
            console.error('Error processing game state:', error);
            return this.handleError(error);
        }
    }
    
    /**
     * Update the model with new experience
     * @param {Object} experience - Experience data
     * @param {GameState} experience.state - Previous state
     * @param {Object} experience.action - Action taken
     * @param {number} experience.reward - Reward received
     * @param {GameState} experience.nextState - Resulting state
     * @param {boolean} [experience.done] - Whether episode is done
     * @returns {number} Temporal difference error
     */
    learn({ state, action, reward, nextState, done = false }) {
        if (!this.learningEnabled) return 0;
        
        try {
            // Enhance states with pattern and defense analysis
            const enhancedState = this.enhanceState(state);
            const enhancedNextState = this.enhanceState(nextState);
            
            // Store experience for potential replay
            const experience = {
                state: enhancedState,
                action,
                reward,
                nextState: enhancedNextState,
                done,
                timestamp: Date.now()
            };
            
            this.experienceBuffer.push(experience);
            this.lastExperience = experience;
            
            // Update Q-learning agent
            const tdError = this.agent.updateQValue(
                enhancedState,
                action,
                reward,
                enhancedNextState,
                done
            );
            
            // Update metrics
            this.updateLearningMetrics(reward, tdError, done);
            
            // Train on a batch of experiences periodically
            if (this.experienceBuffer.length >= this.agent.config.batchSize) {
                this.trainOnBatch();
            }
            
            return tdError;
        } catch (error) {
            console.error('Error during learning:', error);
            return 0;
        }
    }
    
    //#endregion
    
    //#region Analysis Methods
    
    analyzePatterns(gameState) {
        return this.patternRecognizer.analyzeBase(gameState.baseLayout);
    }
    
    analyzeDefense(gameState) {
        return this.defenseScorer.scoreBaseDefense(gameState.baseLayout);
    }
    
    enhanceState(gameState) {
        if (!gameState) return null;
        
        const patternScore = this.patternRecognizer.analyzeBase(gameState.baseLayout).score;
        const defenseScore = this.defenseScorer.scoreBaseDefense(gameState.baseLayout).overallScore;
        
        return {
            ...gameState,
            patternScore,
            defenseScore,
            timestamp: Date.now()
        };
    }
    
    //#endregion
    
    //#region Action Selection
    
    selectAction(gameState, { patternScore, defenseScore }) {
        const enhancedState = {
            ...gameState,
            patternScore,
            defenseScore
        };
        
        return this.agent.selectAction(enhancedState);
    }
    
    //#endregion
    
    //#region Training & Experience Replay
    
    /**
     * Train on a batch of experiences from the replay buffer
     * @param {number} [batchSize] - Number of experiences to sample
     * @returns {Object} Training metrics
     */
    trainOnBatch(batchSize = this.agent.config.batchSize) {
        if (this.experienceBuffer.length < batchSize) {
            return { loss: 0, batchSize: 0 };
        }
        
        // Sample a batch of experiences
        const batch = [];
        for (let i = 0; i < batchSize; i++) {
            const idx = Math.floor(Math.random() * this.experienceBuffer.length);
            batch.push(this.experienceBuffer[idx]);
        }
        
        // Train on the batch
        let totalLoss = 0;
        batch.forEach(exp => {
            const tdError = this.agent.updateQValue(
                exp.state,
                exp.action,
                exp.reward,
                exp.nextState,
                exp.done
            );
            totalLoss += tdError * tdError; // MSE
        });
        
        const loss = Math.sqrt(totalLoss / batch.length);
        this.metrics.lastLoss = loss;
        this.metrics.averageLoss = this.metrics.averageLoss * 0.9 + loss * 0.1;
        
        return {
            loss,
            batchSize: batch.length
        };
    }
    
    //#endregion
    
    //#region Recommendation Engine
    
    generateRecommendations(patternAnalysis, defenseAnalysis, action) {
        const recommendations = [];
        
        // Add pattern-based recommendations
        if (patternAnalysis.matches?.length > 0) {
            const bestMatch = patternAnalysis.matches[0];
            if (bestMatch.similarity > this.patternRecognizer.config.minSimilarity) {
                recommendations.push({
                    type: 'PATTERN',
                    priority: 'high',
                    message: `Base matches "${bestMatch.name}" pattern (${Math.round(bestMatch.similarity * 100)}% match)`,
                    details: this.patternRecognizer.knownPatterns.get(bestMatch.name)?.description
                });
            }
        }
        
        // Add defense recommendations
        if (defenseAnalysis.vulnerabilities?.length > 0) {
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
        const actionRec = this.getActionRecommendation(action);
        if (actionRec) {
            recommendations.push({
                type: 'ACTION',
                priority: 'medium',
                ...actionRec
            });
        }
        
        // Sort by priority (critical > high > medium > low)
        const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        return recommendations.sort((a, b) => 
            priorityOrder[a.priority] - priorityOrder[b.priority]
        );
    }
    
    getActionRecommendation(action) {
        if (!action) return null;
        
        switch (action.type) {
            case 'place':
                return {
                    message: `Consider placing a ${action.building} at (${action.x}, ${action.z})`,
                    details: 'This position was selected based on optimal defense patterns.'
                };
                
            case 'upgrade':
                return {
                    message: `Upgrade suggested for building at (${action.x}, ${action.z})`,
                    details: 'Upgrading this building will improve base defense.'
                };
                
            case 'repair':
                return {
                    message: `Repair needed at (${action.x}, ${action.z})`,
                    details: 'This building is damaged and should be repaired.'
                };
                
            default:
                return null;
        }
    }
    
    //#endregion
    
    //#region Metrics & Monitoring
    
    updateHistory(gameState, analysis) {
        this.history.push({
            timestamp: Date.now(),
            state: gameState,
            ...analysis
        });
        
        // Keep history size manageable
        const maxHistorySize = 1000;
        if (this.history.length > maxHistorySize) {
            this.history = this.history.slice(-maxHistorySize);
        }
        
        this.updateMetrics();
    }
    
    updateLearningMetrics(reward, tdError, done) {
        const now = Date.now();
        const timeDiff = now - this.metrics.lastUpdate;
        
        // Update metrics
        this.metrics.totalSteps++;
        this.metrics.averageReward = this.metrics.averageReward * 0.9 + reward * 0.1;
        
        if (done) {
            this.metrics.totalEpisodes++;
        }
        
        // Update periodically
        if (timeDiff > this.metricsUpdateInterval) {
            this.metrics.lastUpdate = now;
            // Additional periodic updates if needed
        }
    }
    
    getMetrics() {
        return { ...this.metrics };
    }
    
    //#endregion
    
    //#region Error Handling
    
    handleError(error) {
        console.error('ML Integration Error:', error);
        
        return {
            error: error.message,
            action: null,
            patternAnalysis: { score: 0, matches: [] },
            defenseAnalysis: { overallScore: 0, vulnerabilities: [] },
            recommendations: [{
                type: 'ERROR',
                priority: 'CRITICAL',
                message: 'Error processing base analysis',
                details: error.message
            }]
        };
    }
    
    //#endregion
    
    //#region Serialization
    
    /**
     * Save the current state of the ML integration
     * @returns {Object} Serialized state
     */
    toJSON() {
        return {
            agent: this.agent.toJSON(),
            patternRecognizer: this.patternRecognizer.toJSON(),
            defenseScorer: this.defenseScorer.toJSON(),
            metrics: this.metrics,
            learningEnabled: this.learningEnabled,
            version: '2.0.0',
            timestamp: Date.now()
        };
    }
    
    /**
     * Load a saved state
     * @param {Object} json - Serialized state
     * @returns {MLIntegrationV2} New instance with loaded state
     */
    static fromJSON(json) {
        const integration = new MLIntegrationV2({
            learningEnabled: json.learningEnabled
        });
        
        // Restore components from JSON
        integration.agent = QLearningAgentV3.fromJSON(json.agent);
        integration.patternRecognizer = BasePatternRecognizer.fromJSON(json.patternRecognizer);
        integration.defenseScorer = DefenseScorer.fromJSON(json.defenseScorer);
        
        // Restore metrics
        integration.metrics = { ...json.metrics };
        
        return integration;
    }
    
    //#endregion
    
    //#region Utility Methods
    
    /**
     * Reset the integration to initial state
     */
    reset() {
        this.initializeState();
        this.initializeMetrics();
    }
    
    /**
     * Enable or disable learning
     * @param {boolean} enabled - Whether learning should be enabled
     */
    setLearningEnabled(enabled) {
        this.learningEnabled = enabled;
    }
    
    //#endregion
}

export default MLIntegrationV2;
