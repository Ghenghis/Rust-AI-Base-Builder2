// TODO: Refactor complex methods marked by CodeScene
/**
 * Adaptive Learning System for Rust Base Building AI
 * Continuously learns and adapts strategies based on gameplay outcomes and user behavior
 */

import PatternRecognitionNet from './neural-networks/PatternRecognitionNet.js';
import BaseLayoutGA from './genetic-algorithms/BaseLayoutGA.js';
import QLearningAgent from './reinforcement-learning/QLearningAgent.js';
import MLDataCollector from './training/MLDataCollector.js';

export class AdaptiveLearningSystem {
    constructor(options = {}) {
        this.adaptationRate = options.adaptationRate || 0.1;
        this.memoryWindow = options.memoryWindow || 100; // Number of recent experiences to consider
        this.confidenceThreshold = options.confidenceThreshold || 0.7;
        this.retrainingInterval = options.retrainingInterval || 50; // Episodes between retraining
        
        this.isActive = false;
        this.adaptationHistory = [];
        this.performanceMetrics = new Map();
        this.userPreferences = new Map();
        this.strategyWeights = new Map();
        
        // Initialize ML components
        this.patternNet = new PatternRecognitionNet();
        this.geneticAlgorithm = new BaseLayoutGA();
        this.qLearningAgent = new QLearningAgent();
        this.dataCollector = new MLDataCollector();
        
        // Strategy adaptation parameters
        this.strategies = {
            defensive: { weight: 0.25, performance: [] },
            economic: { weight: 0.25, performance: [] },
            aggressive: { weight: 0.25, performance: [] },
            balanced: { weight: 0.25, performance: [] }
        };
        
        this.episodeCount = 0;
        this.lastRetraining = 0;
        this.adaptationQueue = [];
    }

    /**
     * Initialize the adaptive learning system
     */
    async initialize() {
        console.log('Initializing Adaptive Learning System...');
        
        try {
            // Initialize ML components
            await this.patternNet.initialize();
            await this.qLearningAgent.loadModel();
            
            // Load previous adaptations
            await this.loadAdaptationHistory();
            
            // Start data collection
            this.dataCollector.startCollection();
            
            this.isActive = true;
            console.log('Adaptive Learning System initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Adaptive Learning System:', error);
            throw error;
        }
    }

    /**
     * Process gameplay outcome and adapt strategies
     */
    // TODO: Consider extracting helper methods to reduce complexity
    // TODO: Consider extracting helper methods to reduce complexity
    async processGameplayOutcome(outcome) {
        if (!this.isActive) return;

        this.episodeCount++;
        
        // Record outcome
        const adaptationData = {
            episode: this.episodeCount,
            timestamp: Date.now(),
            outcome: outcome,
            strategyUsed: outcome.strategy,
            performance: this.calculatePerformanceScore(outcome),
            context: outcome.context || {}
        };

        this.adaptationHistory.push(adaptationData);
        
        // Maintain memory window
        if (this.adaptationHistory.length > this.memoryWindow) {
            this.adaptationHistory = this.adaptationHistory.slice(-this.memoryWindow);
        }

        // Update strategy performance
        this.updateStrategyPerformance(adaptationData);
        
        // Adapt user preferences
        this.adaptUserPreferences(outcome);
        
        // Check if retraining is needed
        if (this.shouldRetrain()) {
            await this.performAdaptiveRetraining();
        }
        
        // Real-time strategy adjustment
        this.adjustStrategyWeights();
        
        // Queue adaptation if needed
        this.queueAdaptation(adaptationData);
    }

    /**
     * Calculate performance score from outcome
     */
    calculatePerformanceScore(outcome) {
        let score = 0;
        
        // Base success/failure
        score += outcome.success ? 50 : 0;
        
        // Resource efficiency
        if (outcome.resourceEfficiency) {
            score += outcome.resourceEfficiency * 20;
        }
        
        // Time efficiency
        if (outcome.timeToComplete) {
            const timeScore = Math.max(0, 30 - (outcome.timeToComplete / 1000));
            score += timeScore;
        }
        
        // Defense effectiveness
        if (outcome.defenseScore) {
            score += outcome.defenseScore * 0.3;
        }
        
        // User satisfaction (if available)
        if (outcome.userRating) {
            score += outcome.userRating * 10;
        }
        
        return Math.min(100, Math.max(0, score));
    }

    /**
     * Update strategy performance tracking
     */
    updateStrategyPerformance(adaptationData) {
        const strategy = adaptationData.strategyUsed;
        if (this.strategies[strategy]) {
            this.strategies[strategy].performance.push(adaptationData.performance);
            
            // Keep only recent performance data
            if (this.strategies[strategy].performance.length > 20) {
                this.strategies[strategy].performance = this.strategies[strategy].performance.slice(-20);
            }
        }
    }

    /**
     * Adapt to user preferences based on behavior
     */
    adaptUserPreferences(outcome) {
        // Track building type preferences
        if (outcome.buildingsPlaced) {
            outcome.buildingsPlaced.forEach(building => {
                const current = this.userPreferences.get(`building_${building.type}`) || 0;
                this.userPreferences.set(`building_${building.type}`, current + 1);
            });
        }
        
        // Track layout preferences
        if (outcome.layoutPattern) {
            const current = this.userPreferences.get(`layout_${outcome.layoutPattern}`) || 0;
            this.userPreferences.set(`layout_${outcome.layoutPattern}`, current + 1);
        }
        
        // Track strategy preferences based on success
        if (outcome.success && outcome.strategy) {
            const current = this.userPreferences.get(`strategy_${outcome.strategy}`) || 0;
            this.userPreferences.set(`strategy_${outcome.strategy}`, current + 1);
        }
        
        // Adapt to user corrections
        if (outcome.userCorrections) {
            outcome.userCorrections.forEach(correction => {
                this.processUserCorrection(correction);
            });
        }
    }

    /**
     * Process user corrections to improve learning
     */
    processUserCorrection(correction) {
        // Weight user corrections heavily in learning
        const correctionWeight = 2.0;
        
        if (correction.type === 'building_placement') {
            // Learn from placement corrections
            const preferenceKey = `placement_${correction.buildingType}_${correction.context}`;
            const current = this.userPreferences.get(preferenceKey) || 0;
            this.userPreferences.set(preferenceKey, current + correctionWeight);
        }
        
        if (correction.type === 'strategy_adjustment') {
            // Adjust strategy weights based on user feedback
            const strategy = correction.preferredStrategy;
            if (this.strategies[strategy]) {
                this.strategies[strategy].weight += this.adaptationRate * correctionWeight;
                this.normalizeStrategyWeights();
            }
        }
    }

    /**
     * Check if retraining should be performed
     */
    shouldRetrain() {
        const episodesSinceRetraining = this.episodeCount - this.lastRetraining;
        
        // Regular retraining interval
        if (episodesSinceRetraining >= this.retrainingInterval) {
            return true;
        }
        
        // Performance degradation trigger
        const recentPerformance = this.getRecentAveragePerformance();
        const historicalPerformance = this.getHistoricalAveragePerformance();
        
        if (recentPerformance < historicalPerformance * 0.8) {
            console.log('Performance degradation detected, triggering retraining');
            return true;
        }
        
        // Strategy imbalance trigger
        const strategyImbalance = this.calculateStrategyImbalance();
        if (strategyImbalance > 0.6) {
            console.log('Strategy imbalance detected, triggering retraining');
            return true;
        }
        
        return false;
    }

    /**
     * Perform adaptive retraining of ML models
     */
    async performAdaptiveRetraining() {
        console.log('Starting adaptive retraining...');
        
        try {
            // Collect recent training data
            const recentData = await this.collectRecentTrainingData();
            
            if (recentData.length < 10) {
                console.log('Insufficient data for retraining, skipping...');
                return;
            }
            
            // Retrain pattern recognition with emphasis on recent patterns
            await this.adaptivePatternRetraining(recentData);
            
            // Update Q-learning with recent experiences
            await this.adaptiveQLearningUpdate(recentData);
            
            // Run genetic algorithm with adapted parameters
            await this.adaptiveGeneticOptimization();
            
            this.lastRetraining = this.episodeCount;
            console.log('Adaptive retraining completed');
            
        } catch (error) {
            console.error('Adaptive retraining failed:', error);
        }
    }

    /**
     * Adaptive pattern recognition retraining
     */
    async adaptivePatternRetraining(recentData) {
        // Weight recent data more heavily
        const weightedData = recentData.map((sample, index) => ({
            ...sample,
            weight: 1 + (index / recentData.length) * 0.5 // More recent = higher weight
        }));
        
        // Focus on patterns that performed well
        const successfulPatterns = weightedData.filter(sample => 
            sample.performance > this.getAveragePerformance()
        );
        
        if (successfulPatterns.length > 5) {
            await this.patternNet.trainModel(successfulPatterns, null, 20);
        }
    }

    /**
     * Adaptive Q-learning update
     */
    async adaptiveQLearningUpdate(recentData) {
        // Convert recent outcomes to Q-learning experiences
        const experiences = recentData.map(sample => ({
            state: this.outcomeToState(sample.outcome),
            action: this.outcomeToAction(sample.outcome),
            reward: sample.performance / 100, // Normalize to 0-1
            nextState: this.outcomeToState(sample.outcome),
            done: true
        }));
        
        // Update Q-learning with adaptive learning rate
        const originalLearningRate = this.qLearningAgent.learningRate;
        this.qLearningAgent.learningRate = this.adaptationRate;
        
        await this.qLearningAgent.trainBatch(experiences);
        
        this.qLearningAgent.learningRate = originalLearningRate;
    }

    /**
     * Adaptive genetic algorithm optimization
     */
    async adaptiveGeneticOptimization() {
        // Adjust GA parameters based on recent performance
        const avgPerformance = this.getRecentAveragePerformance();
        
        const gaOptions = {
            populationSize: Math.max(20, Math.floor(30 * (1 + avgPerformance / 100))),
            generations: Math.max(20, Math.floor(40 * (1 + avgPerformance / 100))),
            mutationRate: avgPerformance < 50 ? 0.15 : 0.1, // Higher mutation if performance is low
            objectives: this.adaptObjectiveWeights()
        };
        
        this.geneticAlgorithm = new BaseLayoutGA(gaOptions);
        await this.geneticAlgorithm.run();
    }

    /**
     * Adjust strategy weights based on performance
     */
    adjustStrategyWeights() {
        Object.keys(this.strategies).forEach(strategy => {
            const performance = this.strategies[strategy].performance;
            if (performance.length > 0) {
                const avgPerformance = performance.reduce((sum, p) => sum + p, 0) / performance.length;
                const performanceRatio = avgPerformance / 100;
                
                // Adjust weight based on performance
                this.strategies[strategy].weight += this.adaptationRate * (performanceRatio - 0.5);
            }
        });
        
        this.normalizeStrategyWeights();
    }

    /**
     * Normalize strategy weights to sum to 1
     */
    normalizeStrategyWeights() {
        const totalWeight = Object.values(this.strategies).reduce((sum, s) => sum + s.weight, 0);
        
        if (totalWeight > 0) {
            Object.keys(this.strategies).forEach(strategy => {
                this.strategies[strategy].weight /= totalWeight;
            });
        }
    }

    /**
     * Adapt objective weights for genetic algorithm
     */
    adaptObjectiveWeights() {
        const userPrefs = this.analyzeUserPreferences();
        
        return {
            defense: userPrefs.defenseFocus || 0.3,
            utility: userPrefs.utilityFocus || 0.3,
            efficiency: userPrefs.efficiencyFocus || 0.2,
            accessibility: userPrefs.accessibilityFocus || 0.2
        };
    }

    /**
     * Analyze user preferences from interaction history
     */
    analyzeUserPreferences() {
        const preferences = {
            defenseFocus: 0.3,
            utilityFocus: 0.3,
            efficiencyFocus: 0.2,
            accessibilityFocus: 0.2
        };
        
        // Analyze building type preferences
        const defensiveBuildings = ['turret', 'trap', 'wall'].reduce((sum, type) => 
            sum + (this.userPreferences.get(`building_${type}`) || 0), 0
        );
        
        const utilityBuildings = ['furnace', 'workbench', 'storage'].reduce((sum, type) => 
            sum + (this.userPreferences.get(`building_${type}`) || 0), 0
        );
        
        const totalBuildings = defensiveBuildings + utilityBuildings;
        
        if (totalBuildings > 0) {
            preferences.defenseFocus = Math.min(0.6, 0.2 + (defensiveBuildings / totalBuildings) * 0.4);
            preferences.utilityFocus = Math.min(0.6, 0.2 + (utilityBuildings / totalBuildings) * 0.4);
        }
        
        return preferences;
    }

    /**
     * Get recommended strategy based on current learning
     */
    getRecommendedStrategy(context = {}) {
        // Consider strategy weights
        let bestStrategy = 'balanced';
        let bestWeight = 0;
        
        Object.entries(this.strategies).forEach(([strategy, data]) => {
            let adjustedWeight = data.weight;
            
            // Adjust based on context
            if (context.threatLevel === 'high' && strategy === 'defensive') {
                adjustedWeight *= 1.5;
            } else if (context.resources === 'low' && strategy === 'economic') {
                adjustedWeight *= 1.3;
            } else if (context.gamePhase === 'early' && strategy === 'aggressive') {
                adjustedWeight *= 0.7;
            }
            
            if (adjustedWeight > bestWeight) {
                bestWeight = adjustedWeight;
                bestStrategy = strategy;
            }
        });
        
        return {
            strategy: bestStrategy,
            confidence: bestWeight,
            alternatives: this.getAlternativeStrategies(bestStrategy),
            reasoning: this.generateStrategyReasoning(bestStrategy, context)
        };
    }

    /**
     * Get alternative strategies
     */
    getAlternativeStrategies(primaryStrategy) {
        return Object.entries(this.strategies)
            .filter(([strategy]) => strategy !== primaryStrategy)
            .sort(([, a], [, b]) => b.weight - a.weight)
            .slice(0, 2)
            .map(([strategy, data]) => ({
                strategy,
                weight: data.weight
            }));
    }

    /**
     * Generate reasoning for strategy recommendation
     */
    generateStrategyReasoning(strategy, context) {
        const reasons = [];
        
        const strategyData = this.strategies[strategy];
        if (strategyData.performance.length > 0) {
            const avgPerf = strategyData.performance.reduce((sum, p) => sum + p, 0) / strategyData.performance.length;
            reasons.push(`${strategy} strategy has ${avgPerf.toFixed(1)}% average performance`);
        }
        
        if (context.threatLevel === 'high' && strategy === 'defensive') {
            reasons.push('High threat level detected, defensive approach recommended');
        }
        
        if (context.resources === 'abundant' && strategy === 'aggressive') {
            reasons.push('Abundant resources available, aggressive expansion viable');
        }
        
        return reasons;
    }

    /**
     * Collect recent training data
     */
    async collectRecentTrainingData() {
        const recentAdaptations = this.adaptationHistory.slice(-50);
        return recentAdaptations.map(adaptation => ({
            baseData: adaptation.outcome.baseLayout,
            patternType: adaptation.outcome.patternType,
            performance: adaptation.performance,
            timestamp: adaptation.timestamp
        }));
    }

    /**
     * Helper methods for performance calculation
     */
    getRecentAveragePerformance() {
        const recent = this.adaptationHistory.slice(-10);
        if (recent.length === 0) return 50;
        return recent.reduce((sum, a) => sum + a.performance, 0) / recent.length;
    }

    getHistoricalAveragePerformance() {
        if (this.adaptationHistory.length === 0) return 50;
        return this.adaptationHistory.reduce((sum, a) => sum + a.performance, 0) / this.adaptationHistory.length;
    }

    getAveragePerformance() {
        return this.getHistoricalAveragePerformance();
    }

    calculateStrategyImbalance() {
        const weights = Object.values(this.strategies).map(s => s.weight);
        const maxWeight = Math.max(...weights);
        const minWeight = Math.min(...weights);
        return maxWeight - minWeight;
    }

    /**
     * Convert outcome to state/action for Q-learning
     */
    outcomeToState(outcome) {
        return {
            grid: outcome.gridRepresentation || this.createEmptyGrid(),
            resources: outcome.resources || { wood: 1000, stone: 500, metal: 200 }
        };
    }

    outcomeToAction(outcome) {
        // Map outcome to action ID
        const actionMap = {
            'place_foundation': 0,
            'place_wall': 1,
            'place_turret': 2,
            'finish': 99
        };
        return actionMap[outcome.lastAction] || 0;
    }

    createEmptyGrid() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    /**
     * Queue adaptation for batch processing
     */
    queueAdaptation(adaptationData) {
        this.adaptationQueue.push(adaptationData);
        
        // Process queue when it gets large enough
        if (this.adaptationQueue.length >= 10) {
            this.processBatchAdaptations();
        }
    }

    /**
     * Process batch adaptations
     */
    async processBatchAdaptations() {
        if (this.adaptationQueue.length === 0) return;
        
        console.log(`Processing ${this.adaptationQueue.length} batch adaptations`);
        
        // Analyze patterns in the batch
        const patterns = this.analyzeBatchPatterns(this.adaptationQueue);
        
        // Apply batch adaptations
        this.applyBatchAdaptations(patterns);
        
        // Clear queue
        this.adaptationQueue = [];
    }

    /**
     * Analyze patterns in batch adaptations
     */
    analyzeBatchPatterns(adaptations) {
        const patterns = {
            successfulStrategies: new Map(),
            failedStrategies: new Map(),
            commonMistakes: new Map(),
            emergingTrends: new Map()
        };
        
        adaptations.forEach(adaptation => {
            const strategy = adaptation.strategyUsed;
            const success = adaptation.performance > 60;
            
            if (success) {
                patterns.successfulStrategies.set(strategy, 
                    (patterns.successfulStrategies.get(strategy) || 0) + 1);
            } else {
                patterns.failedStrategies.set(strategy, 
                    (patterns.failedStrategies.get(strategy) || 0) + 1);
            }
        });
        
        return patterns;
    }

    /**
     * Apply batch adaptations
     */
    applyBatchAdaptations(patterns) {
        // Boost successful strategies
        patterns.successfulStrategies.forEach((count, strategy) => {
            if (this.strategies[strategy]) {
                this.strategies[strategy].weight += this.adaptationRate * count * 0.1;
            }
        });
        
        // Reduce failed strategies
        patterns.failedStrategies.forEach((count, strategy) => {
            if (this.strategies[strategy]) {
                this.strategies[strategy].weight -= this.adaptationRate * count * 0.05;
                this.strategies[strategy].weight = Math.max(0.1, this.strategies[strategy].weight);
            }
        });
        
        this.normalizeStrategyWeights();
    }

    /**
     * Save adaptation history
     */
    async saveAdaptationHistory() {
        try {
            const data = {
                adaptationHistory: this.adaptationHistory,
                strategies: this.strategies,
                userPreferences: Array.from(this.userPreferences.entries()),
                episodeCount: this.episodeCount,
                timestamp: Date.now()
            };
            
            localStorage.setItem('adaptive_learning_data', JSON.stringify(data));
            console.log('Adaptation history saved');
        } catch (error) {
            console.error('Failed to save adaptation history:', error);
        }
    }

    /**
     * Load adaptation history
     */
    async loadAdaptationHistory() {
        try {
            const data = JSON.parse(localStorage.getItem('adaptive_learning_data'));
            if (data) {
                this.adaptationHistory = data.adaptationHistory || [];
                this.strategies = data.strategies || this.strategies;
                this.userPreferences = new Map(data.userPreferences || []);
                this.episodeCount = data.episodeCount || 0;
                console.log('Adaptation history loaded');
            }
        } catch (error) {
            console.warn('Failed to load adaptation history:', error);
        }
    }

    /**
     * Get adaptation statistics
     */
    getAdaptationStatistics() {
        return {
            episodeCount: this.episodeCount,
            adaptationHistorySize: this.adaptationHistory.length,
            currentStrategies: { ...this.strategies },
            userPreferences: Object.fromEntries(this.userPreferences),
            recentPerformance: this.getRecentAveragePerformance(),
            historicalPerformance: this.getHistoricalAveragePerformance(),
            isActive: this.isActive,
            lastRetraining: this.lastRetraining,
            queueSize: this.adaptationQueue.length
        };
    }

    /**
     * Dispose of the adaptive learning system
     */
    dispose() {
        this.isActive = false;
        
        // Save current state
        this.saveAdaptationHistory();
        
        // Dispose of ML components
        if (this.patternNet) {
            this.patternNet.dispose();
        }
        
        if (this.qLearningAgent) {
            this.qLearningAgent.dispose();
        }
        
        if (this.dataCollector) {
            this.dataCollector.dispose();
        }
        
        // Clear data structures
        this.adaptationHistory = [];
        this.performanceMetrics.clear();
        this.userPreferences.clear();
        this.strategyWeights.clear();
        this.adaptationQueue = [];
        
        console.log('Adaptive Learning System disposed');
    }
}

export default AdaptiveLearningSystem;
