/**
 * MLDataCollectorV2 - Refactored Data Collection System
 * 
 * Collects and processes training data from base building activities with
 * reduced code duplication and improved maintainability.
 */

export class MLDataCollectorV2 {
    /**
     * @typedef {Object} CollectionOptions
     * @property {boolean} [enabled=true] - Whether this collection type is enabled
     * @property {Function} [featureExtractor] - Custom feature extractor function
     * @property {Function} [labelGenerator] - Custom label generator function
     */

    /**
     * @typedef {Object} DataSample
     * @property {string} type - Type of data sample
     * @property {string} category - Category of data (building, outcome, etc.)
     * @property {Object} features - Extracted features
     * @property {Object} labels - Generated labels
     * @property {Object} context - Additional context
     */

    constructor(options = {}) {
        // Configuration
        this.config = {
            maxBufferSize: options.maxBufferSize || 1000,
            autoSave: options.autoSave !== false,
            saveInterval: options.saveInterval || 30000, // 30 seconds
            ...options
        };

        // State
        this.dataBuffer = [];
        this.eventListeners = new Map();
        this.isCollecting = false;
        this.sessionId = this.generateSessionId();
        this.sessionStartTime = 0;

        // Collection categories with their configurations
        this.collectors = {
            building: this.createCollector('building', {
                enabled: options.collectBuilding !== false,
                featureExtractor: this.extractBuildingFeatures.bind(this),
                labelGenerator: this.generateBuildingLabels.bind(this)
            }),
            outcome: this.createCollector('outcome', {
                enabled: options.collectOutcomes !== false,
                featureExtractor: this.extractOutcomeFeatures.bind(this),
                labelGenerator: this.generateOutcomeLabels.bind(this)
            }),
            performance: this.createCollector('performance', {
                enabled: options.collectPerformance !== false,
                featureExtractor: this.extractPerformanceFeatures.bind(this),
                labelGenerator: this.generatePerformanceLabels.bind(this)
            }),
            behavior: this.createCollector('behavior', {
                enabled: options.collectUserBehavior !== false,
                featureExtractor: this.extractBehaviorFeatures.bind(this),
                labelGenerator: this.generateBehaviorLabels.bind(this)
            })
        };

        // Initialize auto-save if enabled
        if (this.config.autoSave) {
            this.startAutoSave();
        }
    }

    //#region Public API

    /**
     * Start data collection
     */
    startCollection() {
        this.isCollecting = true;
        this.sessionStartTime = Date.now();
        console.log(`ML Data Collection started - Session: ${this.sessionId}`);
        
        // Initialize all enabled collectors
        Object.values(this.collectors).forEach(collector => {
            if (collector.enabled && typeof collector.initialize === 'function') {
                collector.initialize();
            }
        });
        
        this.emit('collectionStarted', { sessionId: this.sessionId });
    }

    /**
     * Stop data collection
     */
    stopCollection() {
        this.isCollecting = false;
        
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
        }
        
        // Save remaining data
        if (this.dataBuffer.length > 0) {
            this.saveCollectedData();
        }
        
        this.emit('collectionStopped', { 
            sessionId: this.sessionId, 
            samplesCollected: this.dataBuffer.length 
        });
    }

    /**
     * Collect a data sample
     * @param {string} category - Category of the data (building, outcome, etc.)
     * @param {Object} data - Raw data to collect
     * @param {Object} [options] - Collection options
     */
    collect(category, data, options = {}) {
        if (!this.isCollecting) return null;
        
        const collector = this.collectors[category];
        if (!collector?.enabled) return null;
        
        try {
            const timestamp = Date.now();
            const sample = {
                ...data,
                timestamp,
                sessionId: this.sessionId,
                category
            };
            
            // Extract features and generate labels
            const features = collector.featureExtractor(sample);
            const labels = collector.labelGenerator(sample);
            
            const enrichedSample = {
                ...sample,
                features,
                labels,
                metadata: {
                    version: '2.0',
                    source: options.source || 'default',
                    collectionTime: new Date(timestamp).toISOString()
                }
            };
            
            this.addToBuffer(enrichedSample);
            this.emit('sampleCollected', { category, sample: enrichedSample });
            
            return enrichedSample;
        } catch (error) {
            console.error(`Error collecting ${category} sample:`, error);
            this.emit('collectionError', { category, error, data });
            return null;
        }
    }

    //#endregion

    //#region Collector Configuration

    /**
     * Create a collector configuration
     * @private
     */
    createCollector(category, config) {
        return {
            enabled: config.enabled !== false,
            category,
            featureExtractor: config.featureExtractor || (() => ({})),
            labelGenerator: config.labelGenerator || (() => ({})),
            initialize: config.initialize,
            onSample: config.onSample
        };
    }

    /**
     * Register a new collector
     * @param {string} category - Category name
     * @param {Object} config - Collector configuration
     * @param {Function} config.featureExtractor - Feature extraction function
     * @param {Function} config.labelGenerator - Label generation function
     * @param {Function} [config.initialize] - Initialization function
     */
    registerCollector(category, config) {
        if (this.collectors[category]) {
            console.warn(`Collector '${category}' already exists and will be overwritten`);
        }
        
        this.collectors[category] = this.createCollector(category, {
            enabled: true,
            ...config
        });
    }

    //#endregion

    //#region Feature Extraction (Default Implementations)

    extractBuildingFeatures(sample) {
        const basicFeatures = this._getBasicBuildingFeatures(sample);
        const contextFeatures = this._getBuildingContextFeatures(sample);
        
        return { ...basicFeatures, ...contextFeatures };
    }
    
    _getBasicBuildingFeatures(sample) {
        return {
            buildingType: this.encodeBuildingType(sample.buildingType),
            position: this.normalizePosition(sample.position),
            rotation: sample.rotation || 0
        };
    }
    
    _getBuildingContextFeatures(sample) {
        return {
            nearbyBuildingCount: sample.context?.nearbyBuildings?.length || 0,
            resourceAvailability: this.normalizeResources(sample.context?.resourcesAvailable || {}),
            sequencePosition: sample.context?.buildingSequence || 0,
            timeOfDay: this.getTimeOfDay(sample.timestamp)
        };
    }

    extractOutcomeFeatures(sample) {
        const baseFeatures = this._getBaseOutcomeFeatures(sample);
        
        if (sample.type === 'raid_outcome') {
            return this._addRaidSpecificFeatures(baseFeatures, sample);
        }

        return baseFeatures;
    }
    
    _getBaseOutcomeFeatures(sample) {
        return {
            outcome: sample.outcome,
            success: sample.outcome === 'success' ? 1 : 0,
            baseComplexity: this.calculateBaseComplexity(sample.baseLayout || {}),
            defenseScore: this.calculateDefenseScore(sample.defenseEffectiveness || {}),
            resourceValue: this.calculateResourceValue(
                sample.resourcesLost || 0, 
                sample.resourcesDefended || 0
            ),
            timestamp: sample.timestamp
        };
    }
    
    _addRaidSpecificFeatures(baseFeatures, sample) {
        const attackFeatures = this._getAttackFeatures(sample);
        const defenseFeatures = this._getDefenseFeatures(sample);
        
        return { ...baseFeatures, ...attackFeatures, ...defenseFeatures };
    }
    
    _getAttackFeatures(sample) {
        return {
            attackerStrength: this.calculateAttackerStrength(sample.attackerInfo || {}),
            timeToBreach: this.normalizeTime(sample.defenseEffectiveness?.timeToBreachCore)
        };
    }
    
    _getDefenseFeatures(sample) {
        const defenseData = sample.defenseEffectiveness || {};
        return {
            wallsDestroyed: defenseData.wallsDestroyed || 0,
            trapsTriggered: defenseData.trapsTriggered || 0,
            turretsActive: defenseData.turretsActive || 0
        };
    }

    extractPerformanceFeatures(sample) {
        if (sample.type === 'resource_efficiency') {
            return this._extractResourceEfficiencyFeatures(sample);
        }
        
        return this._extractDefaultPerformanceFeatures(sample);
    }
    
    _extractResourceEfficiencyFeatures(sample) {
        const resourceMetrics = this._getResourceMetrics(sample);
        const operationalMetrics = this._getOperationalMetrics(sample);
        
        return { ...resourceMetrics, ...operationalMetrics, timestamp: sample.timestamp };
    }
    
    _getResourceMetrics(sample) {
        const metrics = sample.metrics || {};
        return {
            gatherRate: metrics.resourceGatherRate || 0,
            storageUtilization: metrics.storageUtilization || 0
        };
    }
    
    _getOperationalMetrics(sample) {
        const metrics = sample.metrics || {};
        return {
            maintenanceCost: metrics.buildingMaintenance || 0,
            defenseReadiness: metrics.defenseReadiness || 0
        };
    }
    
    _extractDefaultPerformanceFeatures(sample) {
        return {
            timestamp: sample.timestamp,
            type: sample.type || 'unknown'
        };
    }

    _extractAIPerformanceFeatures(sample) {
        return {
            decisionType: sample.decisionType,
            executionTime: this.normalizeExecutionTime(sample.executionTime || 0),
            accuracy: sample.accuracy || 0,
            resourceEfficiency: this.calculateResourceEfficiency(sample.resourcesUsed || {}),
            outcomeSuccess: sample.outcome === 'success' ? 1 : 0,
            timestamp: sample.timestamp
        };
    }

    extractBehaviorFeatures(sample) {
        return {
            actionType: this.encodeActionType(sample.action),
            buildingStyle: this.encodeBuildingStyle(sample.preferences?.buildingStyle),
            riskTolerance: sample.preferences?.riskTolerance || this.calculateDefaultRiskTolerance(sample),
            resourcePriority: this.encodeResourcePriority(sample.preferences?.resourcePriority || {}),
            sessionTime: (sample.timestamp - this.sessionStartTime) / 1000 / 60, // minutes
            timestamp: sample.timestamp
        };
    }

    //#endregion

    //#region Label Generation (Default Implementations)

    generateBuildingLabels(sample) {
        return {
            patternType: this.inferPatternType(sample),
            effectiveness: this.predictEffectiveness(sample),
            optimalPlacement: this.isOptimalPlacement(sample) ? 1 : 0
        };
    }

    generateOutcomeLabels(sample) {
        return {
            success: sample.outcome === 'success' ? 1 : 0,
            defenseRating: this.calculateDefenseRating(sample),
            improvementNeeded: this.identifyImprovementAreas(sample).join(',')
        };
    }

    generatePerformanceLabels(sample) {
        return {
            efficiency: this.calculateEfficiencyScore(sample),
            optimization: this.identifyOptimizationOpportunities(sample).join(',')
        };
    }

    generateBehaviorLabels(sample) {
        return {
            playerType: this.classifyPlayerType(sample),
            skillLevel: this.estimateSkillLevel(sample)
        };
    }

    //#endregion

    //#region Helper Methods

    addToBuffer(sample) {
        this.dataBuffer.push(sample);
        
        // Check if buffer needs to be flushed
        if (this.dataBuffer.length >= this.config.maxBufferSize) {
            this.saveCollectedData();
        }
    }

    async saveCollectedData() {
        if (this.dataBuffer.length === 0) return;
        
        try {
            // In a real implementation, this would save to IndexedDB or a server
            console.log(`Saving ${this.dataBuffer.length} samples to storage`);
            // Reset buffer after saving
            this.dataBuffer = [];
            this.emit('dataSaved', { count: this.dataBuffer.length });
        } catch (error) {
            console.error('Error saving data:', error);
            this.emit('saveError', { error });
        }
    }

    startAutoSave() {
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
        }
        
        this.autoSaveTimer = setInterval(() => {
            if (this.dataBuffer.length > 0) {
                this.saveCollectedData();
            }
        }, this.config.saveInterval);
    }

    //#endregion

    //#region Event Handling

    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, new Set());
        }
        this.eventListeners.get(event).add(callback);
        return () => this.off(event, callback);
    }

    off(event, callback) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).delete(callback);
        }
    }

    emit(event, data) {
        if (this.eventListeners.has(event)) {
            for (const callback of this.eventListeners.get(event)) {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in ${event} listener:`, error);
                }
            }
        }
    }

    //#endregion

    //#region Utility Methods

    generateSessionId() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    // Stub implementations for required methods
    encodeBuildingType() { return 0; }
    normalizePosition() { return { x: 0, y: 0, z: 0 }; }
    normalizeResources() { return {}; }
    getTimeOfDay() { return 0; }
    calculateBaseComplexity() { return 0; }
    calculateDefenseScore() { return 0; }
    calculateResourceValue() { return 0; }
    calculateAttackerStrength() { return 0; }
    normalizeTime() { return 0; }
    normalizeExecutionTime() { return 0; }
    calculateResourceEfficiency() { return 0; }
    encodeActionType() { return 0; }
    encodeBuildingStyle() { return 0; }
    encodeResourcePriority() { return []; }
    inferPatternType() { return 'unknown'; }
    predictEffectiveness() { return 0; }
    isOptimalPlacement() { return false; }
    calculateDefenseRating() { return 0; }
    identifyImprovementAreas() { return []; }
    calculateEfficiencyScore() { return 0; }
    identifyOptimizationOpportunities() { return []; }
    classifyPlayerType() { return 'balanced'; }
    estimateSkillLevel() { return 1; }
    calculateDefaultRiskTolerance() { return 0.5; }

    //#endregion
}

export default MLDataCollectorV2;
