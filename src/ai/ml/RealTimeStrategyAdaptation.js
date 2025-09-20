/**
 * Real-Time Strategy Adaptation System
 * Dynamically adjusts AI strategies based on live gameplay conditions and threats
 */

export class RealTimeStrategyAdaptation {
    constructor(options = {}) {
        this.adaptationSpeed = options.adaptationSpeed || 0.15;
        this.threatDetectionThreshold = options.threatDetectionThreshold || 0.6;
        this.strategyChangeThreshold = options.strategyChangeThreshold || 0.3;
        this.monitoringInterval = options.monitoringInterval || 5000; // 5 seconds
        
        this.isActive = false;
        this.currentStrategy = 'balanced';
        this.threatLevel = 0;
        this.gamePhase = 'early';
        this.resourceStatus = 'normal';
        
        // Strategy definitions with adaptive parameters
        this.strategies = {
            defensive: {
                buildingPriorities: { turret: 0.4, wall: 0.3, trap: 0.2, foundation: 0.1 },
                resourceAllocation: { defense: 0.6, utility: 0.2, expansion: 0.2 },
                riskTolerance: 0.2,
                adaptationTriggers: ['high_threat', 'under_attack', 'resource_scarcity']
            },
            aggressive: {
                buildingPriorities: { foundation: 0.3, wall: 0.2, turret: 0.3, gate: 0.2 },
                resourceAllocation: { expansion: 0.5, defense: 0.3, utility: 0.2 },
                riskTolerance: 0.8,
                adaptationTriggers: ['resource_abundance', 'low_threat', 'early_game']
            },
            economic: {
                buildingPriorities: { storage: 0.3, furnace: 0.3, workbench: 0.2, foundation: 0.2 },
                resourceAllocation: { utility: 0.6, expansion: 0.3, defense: 0.1 },
                riskTolerance: 0.4,
                adaptationTriggers: ['resource_focus', 'safe_environment', 'mid_game']
            },
            balanced: {
                buildingPriorities: { foundation: 0.25, wall: 0.25, turret: 0.2, storage: 0.15, furnace: 0.15 },
                resourceAllocation: { defense: 0.33, utility: 0.33, expansion: 0.34 },
                riskTolerance: 0.5,
                adaptationTriggers: ['normal_conditions', 'mixed_threats']
            }
        };
        
        // Environmental monitoring
        this.environmentalFactors = {
            playerActivity: 0,
            nearbyThreats: 0,
            resourceAvailability: 1,
            baseVulnerability: 0,
            timeOfDay: 'day',
            weatherConditions: 'clear'
        };
        
        // Adaptation history for learning
        this.adaptationHistory = [];
        this.strategyPerformance = new Map();
        this.monitoringTimer = null;
        
        // Event listeners for real-time updates
        this.eventListeners = new Map();
    }

    /**
     * Initialize real-time strategy adaptation
     */
    async initialize() {
        console.log('Initializing Real-Time Strategy Adaptation...');
        
        try {
            // Initialize strategy performance tracking
            Object.keys(this.strategies).forEach(strategy => {
                this.strategyPerformance.set(strategy, {
                    successRate: 0.5,
                    averagePerformance: 50,
                    usageCount: 0,
                    lastUsed: 0
                });
            });
            
            // Set up environmental monitoring
            this.setupEnvironmentalMonitoring();
            
            // Start real-time monitoring
            this.startRealTimeMonitoring();
            
            this.isActive = true;
            console.log('Real-Time Strategy Adaptation initialized');
            
        } catch (error) {
            console.error('Failed to initialize Real-Time Strategy Adaptation:', error);
            throw error;
        }
    }

    /**
     * Set up environmental monitoring systems
     */
    setupEnvironmentalMonitoring() {
        // Monitor player activity
        this.on('playerAction', (action) => {
            this.updatePlayerActivity(action);
        });
        
        // Monitor threats
        this.on('threatDetected', (threat) => {
            this.updateThreatLevel(threat);
        });
        
        // Monitor resource changes
        this.on('resourceUpdate', (resources) => {
            this.updateResourceStatus(resources);
        });
        
        // Monitor base damage
        this.on('baseDamage', (damage) => {
            this.updateBaseVulnerability(damage);
        });
        
        // Monitor game phase changes
        this.on('gamePhaseChange', (phase) => {
            this.updateGamePhase(phase);
        });
    }

    /**
     * Start real-time monitoring and adaptation
     */
    startRealTimeMonitoring() {
        this.monitoringTimer = setInterval(() => {
            this.performRealTimeAnalysis();
        }, this.monitoringInterval);
    }

    /**
     * Perform real-time analysis and adaptation
     */
    async performRealTimeAnalysis() {
        if (!this.isActive) return;
        
        try {
            // Analyze current conditions
            const conditions = this.analyzeCurrentConditions();
            
            // Determine optimal strategy
            const optimalStrategy = this.determineOptimalStrategy(conditions);
            
            // Check if strategy change is needed
            if (this.shouldChangeStrategy(optimalStrategy, conditions)) {
                await this.adaptStrategy(optimalStrategy, conditions);
            }
            
            // Update environmental factors
            this.updateEnvironmentalFactors();
            
            // Record adaptation data
            this.recordAdaptationData(conditions, optimalStrategy);
            
        } catch (error) {
            console.error('Real-time analysis failed:', error);
        }
    }

    /**
     * Analyze current game conditions
     */
    analyzeCurrentConditions() {
        const conditions = {
            threatLevel: this.calculateThreatLevel(),
            resourceStatus: this.calculateResourceStatus(),
            baseStatus: this.calculateBaseStatus(),
            gamePhase: this.gamePhase,
            playerBehavior: this.analyzePlayerBehavior(),
            environmentalPressure: this.calculateEnvironmentalPressure(),
            timestamp: Date.now()
        };
        
        return conditions;
    }

    /**
     * Calculate current threat level
     */
    calculateThreatLevel() {
        let threatScore = 0;
        
        // Nearby player activity
        threatScore += this.environmentalFactors.playerActivity * 0.3;
        
        // Direct threats
        threatScore += this.environmentalFactors.nearbyThreats * 0.4;
        
        // Base vulnerability
        threatScore += this.environmentalFactors.baseVulnerability * 0.2;
        
        // Time-based factors
        if (this.environmentalFactors.timeOfDay === 'night') {
            threatScore += 0.1; // Higher threat at night
        }
        
        return Math.min(1, threatScore);
    }

    /**
     * Calculate resource status
     */
    calculateResourceStatus() {
        const availability = this.environmentalFactors.resourceAvailability;
        
        if (availability > 0.8) return 'abundant';
        if (availability > 0.5) return 'normal';
        if (availability > 0.2) return 'scarce';
        return 'critical';
    }

    /**
     * Calculate base status
     */
    calculateBaseStatus() {
        const vulnerability = this.environmentalFactors.baseVulnerability;
        
        return {
            integrity: 1 - vulnerability,
            defensiveStrength: this.calculateDefensiveStrength(),
            expansionPotential: this.calculateExpansionPotential(),
            efficiency: this.calculateBaseEfficiency()
        };
    }

    /**
     * Determine optimal strategy based on conditions
     */
    determineOptimalStrategy(conditions) {
        const strategyScores = new Map();
        
        // Score each strategy based on current conditions
        Object.entries(this.strategies).forEach(([strategyName, strategy]) => {
            let score = 0;
            
            // Threat-based scoring
            if (conditions.threatLevel > 0.7 && strategyName === 'defensive') {
                score += 0.4;
            } else if (conditions.threatLevel < 0.3 && strategyName === 'aggressive') {
                score += 0.3;
            }
            
            // Resource-based scoring
            if (conditions.resourceStatus === 'abundant' && strategyName === 'economic') {
                score += 0.3;
            } else if (conditions.resourceStatus === 'scarce' && strategyName === 'defensive') {
                score += 0.2;
            }
            
            // Game phase scoring
            if (conditions.gamePhase === 'early' && strategyName === 'economic') {
                score += 0.2;
            } else if (conditions.gamePhase === 'late' && strategyName === 'defensive') {
                score += 0.2;
            }
            
            // Historical performance
            const performance = this.strategyPerformance.get(strategyName);
            score += performance.successRate * 0.2;
            
            // Risk tolerance matching
            const riskMatch = 1 - Math.abs(strategy.riskTolerance - this.calculateDesiredRiskTolerance(conditions));
            score += riskMatch * 0.1;
            
            strategyScores.set(strategyName, score);
        });
        
        // Find best strategy
        let bestStrategy = 'balanced';
        let bestScore = 0;
        
        strategyScores.forEach((score, strategy) => {
            if (score > bestScore) {
                bestScore = score;
                bestStrategy = strategy;
            }
        });
        
        return {
            strategy: bestStrategy,
            confidence: bestScore,
            alternatives: this.getAlternativeStrategies(strategyScores, bestStrategy)
        };
    }

    /**
     * Check if strategy change is warranted
     */
    shouldChangeStrategy(optimalStrategy, conditions) {
        // Don't change if confidence is low
        if (optimalStrategy.confidence < this.strategyChangeThreshold) {
            return false;
        }
        
        // Don't change if already using optimal strategy
        if (this.currentStrategy === optimalStrategy.strategy) {
            return false;
        }
        
        // Check if change would be beneficial
        const currentPerformance = this.strategyPerformance.get(this.currentStrategy);
        const newPerformance = this.strategyPerformance.get(optimalStrategy.strategy);
        
        const performanceDelta = newPerformance.averagePerformance - currentPerformance.averagePerformance;
        
        return performanceDelta > 10 || conditions.threatLevel > this.threatDetectionThreshold;
    }

    /**
     * Adapt to new strategy
     */
    async adaptStrategy(optimalStrategy, conditions) {
        const previousStrategy = this.currentStrategy;
        const newStrategy = optimalStrategy.strategy;
        
        console.log(`Adapting strategy from ${previousStrategy} to ${newStrategy} (confidence: ${optimalStrategy.confidence.toFixed(2)})`);
        
        // Record strategy change
        this.adaptationHistory.push({
            timestamp: Date.now(),
            from: previousStrategy,
            to: newStrategy,
            reason: this.generateAdaptationReason(conditions),
            confidence: optimalStrategy.confidence,
            conditions: { ...conditions }
        });
        
        // Update current strategy
        this.currentStrategy = newStrategy;
        
        // Apply strategy changes
        await this.applyStrategyChanges(newStrategy, previousStrategy);
        
        // Update performance tracking
        this.updateStrategyUsage(newStrategy);
        
        // Emit strategy change event
        this.emit('strategyChanged', {
            from: previousStrategy,
            to: newStrategy,
            reason: this.generateAdaptationReason(conditions),
            confidence: optimalStrategy.confidence
        });
    }

    /**
     * Apply strategy changes to AI behavior
     */
    async applyStrategyChanges(newStrategy, previousStrategy) {
        const strategy = this.strategies[newStrategy];
        
        // Update building priorities
        this.emit('buildingPrioritiesChanged', strategy.buildingPriorities);
        
        // Update resource allocation
        this.emit('resourceAllocationChanged', strategy.resourceAllocation);
        
        // Update risk tolerance
        this.emit('riskToleranceChanged', strategy.riskTolerance);
        
        // Gradual transition for smooth adaptation
        await this.performGradualTransition(previousStrategy, newStrategy);
    }

    /**
     * Perform gradual transition between strategies
     */
    async performGradualTransition(fromStrategy, toStrategy) {
        const transitionSteps = 5;
        const stepDuration = 1000; // 1 second per step
        
        const fromConfig = this.strategies[fromStrategy];
        const toConfig = this.strategies[toStrategy];
        
        for (let step = 1; step <= transitionSteps; step++) {
            const progress = step / transitionSteps;
            
            // Interpolate building priorities
            const interpolatedPriorities = {};
            Object.keys(toConfig.buildingPriorities).forEach(building => {
                const fromValue = fromConfig.buildingPriorities[building] || 0;
                const toValue = toConfig.buildingPriorities[building];
                interpolatedPriorities[building] = fromValue + (toValue - fromValue) * progress;
            });
            
            // Interpolate resource allocation
            const interpolatedAllocation = {};
            Object.keys(toConfig.resourceAllocation).forEach(resource => {
                const fromValue = fromConfig.resourceAllocation[resource] || 0;
                const toValue = toConfig.resourceAllocation[resource];
                interpolatedAllocation[resource] = fromValue + (toValue - fromValue) * progress;
            });
            
            // Apply interpolated values
            this.emit('transitionStep', {
                step: step,
                progress: progress,
                buildingPriorities: interpolatedPriorities,
                resourceAllocation: interpolatedAllocation
            });
            
            // Wait before next step
            await new Promise(resolve => setTimeout(resolve, stepDuration));
        }
    }

    /**
     * Update environmental factors based on game events
     */
    updatePlayerActivity(action) {
        // Increase activity based on action type
        const activityIncrease = {
            'building_placed': 0.1,
            'building_destroyed': 0.2,
            'player_spotted': 0.3,
            'shots_fired': 0.4,
            'explosion': 0.5
        };
        
        const increase = activityIncrease[action.type] || 0.05;
        this.environmentalFactors.playerActivity = Math.min(1, 
            this.environmentalFactors.playerActivity + increase);
        
        // Decay over time
        setTimeout(() => {
            this.environmentalFactors.playerActivity *= 0.9;
        }, 30000); // 30 seconds
    }

    updateThreatLevel(threat) {
        const threatIncrease = {
            'player_nearby': 0.2,
            'hostile_action': 0.4,
            'raid_detected': 0.8,
            'base_attacked': 1.0
        };
        
        const increase = threatIncrease[threat.type] || 0.1;
        this.environmentalFactors.nearbyThreats = Math.min(1,
            this.environmentalFactors.nearbyThreats + increase);
        
        // Gradual decay
        setTimeout(() => {
            this.environmentalFactors.nearbyThreats *= 0.8;
        }, 60000); // 1 minute
    }

    updateResourceStatus(resources) {
        const totalResources = (resources.wood || 0) + (resources.stone || 0) + (resources.metal || 0);
        const maxResources = 10000; // Assumed maximum
        
        this.environmentalFactors.resourceAvailability = Math.min(1, totalResources / maxResources);
    }

    updateBaseVulnerability(damage) {
        const vulnerabilityIncrease = damage.severity * 0.1;
        this.environmentalFactors.baseVulnerability = Math.min(1,
            this.environmentalFactors.baseVulnerability + vulnerabilityIncrease);
        
        // Vulnerability decreases as repairs are made
        setTimeout(() => {
            this.environmentalFactors.baseVulnerability *= 0.95;
        }, 120000); // 2 minutes
    }

    updateGamePhase(phase) {
        this.gamePhase = phase;
        console.log(`Game phase updated to: ${phase}`);
    }

    /**
     * Generate adaptation reasoning
     */
    generateAdaptationReason(conditions) {
        const reasons = [];
        
        if (conditions.threatLevel > 0.7) {
            reasons.push('High threat level detected');
        }
        
        if (conditions.resourceStatus === 'scarce') {
            reasons.push('Resource scarcity requires defensive focus');
        }
        
        if (conditions.resourceStatus === 'abundant') {
            reasons.push('Abundant resources enable expansion');
        }
        
        if (conditions.gamePhase === 'late') {
            reasons.push('Late game phase requires defensive positioning');
        }
        
        return reasons.length > 0 ? reasons.join(', ') : 'Optimization based on current conditions';
    }

    /**
     * Get current strategy recommendation
     */
    getCurrentStrategyRecommendation() {
        const conditions = this.analyzeCurrentConditions();
        const optimal = this.determineOptimalStrategy(conditions);
        
        return {
            currentStrategy: this.currentStrategy,
            recommendedStrategy: optimal.strategy,
            confidence: optimal.confidence,
            shouldChange: this.shouldChangeStrategy(optimal, conditions),
            reasoning: this.generateAdaptationReason(conditions),
            conditions: conditions,
            alternatives: optimal.alternatives
        };
    }

    /**
     * Get adaptation statistics
     */
    getAdaptationStatistics() {
        return {
            isActive: this.isActive,
            currentStrategy: this.currentStrategy,
            threatLevel: this.threatLevel,
            gamePhase: this.gamePhase,
            resourceStatus: this.resourceStatus,
            adaptationCount: this.adaptationHistory.length,
            strategyPerformance: Object.fromEntries(this.strategyPerformance),
            environmentalFactors: { ...this.environmentalFactors },
            recentAdaptations: this.adaptationHistory.slice(-5)
        };
    }

    /**
     * Event system for real-time updates
     */
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }

    /**
     * Helper methods
     */
    analyzePlayerBehavior() {
        // Analyze recent player actions to determine behavior patterns
        return {
            aggressiveness: this.environmentalFactors.playerActivity,
            predictability: 0.5, // Placeholder
            skillLevel: 0.7 // Placeholder
        };
    }

    calculateEnvironmentalPressure() {
        return (this.environmentalFactors.nearbyThreats + 
                this.environmentalFactors.baseVulnerability + 
                (1 - this.environmentalFactors.resourceAvailability)) / 3;
    }

    calculateDesiredRiskTolerance(conditions) {
        let riskTolerance = 0.5;
        
        // Lower risk tolerance with higher threats
        riskTolerance -= conditions.threatLevel * 0.3;
        
        // Higher risk tolerance with abundant resources
        if (conditions.resourceStatus === 'abundant') {
            riskTolerance += 0.2;
        }
        
        // Lower risk tolerance in late game
        if (conditions.gamePhase === 'late') {
            riskTolerance -= 0.1;
        }
        
        return Math.max(0, Math.min(1, riskTolerance));
    }

    getAlternativeStrategies(strategyScores, bestStrategy) {
        return Array.from(strategyScores.entries())
            .filter(([strategy]) => strategy !== bestStrategy)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 2)
            .map(([strategy, score]) => ({ strategy, score }));
    }

    calculateDefensiveStrength() {
        // Placeholder calculation
        return 0.7;
    }

    calculateExpansionPotential() {
        // Placeholder calculation
        return 0.6;
    }

    calculateBaseEfficiency() {
        // Placeholder calculation
        return 0.8;
    }

    updateStrategyUsage(strategy) {
        const performance = this.strategyPerformance.get(strategy);
        performance.usageCount++;
        performance.lastUsed = Date.now();
    }

    updateEnvironmentalFactors() {
        // Natural decay of environmental factors
        this.environmentalFactors.playerActivity *= 0.99;
        this.environmentalFactors.nearbyThreats *= 0.98;
        this.environmentalFactors.baseVulnerability *= 0.995;
    }

    recordAdaptationData(conditions, optimalStrategy) {
        // Record data for learning and analysis
        const adaptationData = {
            timestamp: Date.now(),
            conditions: { ...conditions },
            currentStrategy: this.currentStrategy,
            recommendedStrategy: optimalStrategy.strategy,
            confidence: optimalStrategy.confidence
        };
        
        // Keep only recent data
        this.adaptationHistory.push(adaptationData);
        if (this.adaptationHistory.length > 100) {
            this.adaptationHistory = this.adaptationHistory.slice(-100);
        }
    }

    /**
     * Stop real-time monitoring
     */
    stop() {
        this.isActive = false;
        
        if (this.monitoringTimer) {
            clearInterval(this.monitoringTimer);
            this.monitoringTimer = null;
        }
        
        console.log('Real-Time Strategy Adaptation stopped');
    }

    /**
     * Dispose of the system
     */
    dispose() {
        this.stop();
        
        this.eventListeners.clear();
        this.adaptationHistory = [];
        this.strategyPerformance.clear();
        
        console.log('Real-Time Strategy Adaptation disposed');
    }
}

export default RealTimeStrategyAdaptation;
