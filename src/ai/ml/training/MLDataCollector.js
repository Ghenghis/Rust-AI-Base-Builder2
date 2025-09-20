/**
 * Machine Learning Data Collection System
 * Collects training data from base building activities and gameplay outcomes
 */

export class MLDataCollector {
    constructor(options = {}) {
        this.collectBuilding = options.collectBuilding !== false;
        this.collectOutcomes = options.collectOutcomes !== false;
        this.collectPerformance = options.collectPerformance !== false;
        this.collectUserBehavior = options.collectUserBehavior !== false;
        
        this.dataBuffer = [];
        this.maxBufferSize = options.maxBufferSize || 1000;
        this.autoSave = options.autoSave !== false;
        this.saveInterval = options.saveInterval || 30000; // 30 seconds
        
        this.eventListeners = new Map();
        this.isCollecting = false;
        this.sessionId = this.generateSessionId();
        
        if (this.autoSave) {
            this.startAutoSave();
        }
    }

    /**
     * Start data collection
     */
    startCollection() {
        this.isCollecting = true;
        this.sessionStartTime = Date.now();
        console.log(`ML Data Collection started - Session: ${this.sessionId}`);
        
        // Initialize data collection hooks
        this.initializeBuildingDataCollection();
        this.initializeOutcomeDataCollection();
        this.initializePerformanceDataCollection();
        this.initializeUserBehaviorCollection();
    }

    /**
     * Stop data collection
     */
    stopCollection() {
        this.isCollecting = false;
        console.log(`ML Data Collection stopped - Collected ${this.dataBuffer.length} samples`);
        
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
        }
        
        // Save remaining data
        if (this.dataBuffer.length > 0) {
            this.saveCollectedData();
        }
    }

    /**
     * Initialize building activity data collection
     */
    initializeBuildingDataCollection() {
        if (!this.collectBuilding) return;

        // Hook into building placement events
        this.on('buildingPlaced', (data) => {
            this.collectBuildingSample({
                type: 'building_placement',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                buildingType: data.prefabName,
                position: { x: data.x, y: data.y, z: data.z },
                rotation: data.rotation,
                context: {
                    nearbyBuildings: this.getNearbyBuildings(data.position),
                    resourcesAvailable: data.resources,
                    baseSize: data.baseSize,
                    buildingSequence: data.sequenceNumber
                }
            });
        });

        // Hook into building removal events
        this.on('buildingRemoved', (data) => {
            this.collectBuildingSample({
                type: 'building_removal',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                buildingType: data.prefabName,
                position: data.position,
                reason: data.reason, // user_action, raid_damage, decay
                context: {
                    timePlaced: data.timePlaced,
                    damageReceived: data.damageReceived
                }
            });
        });
    }

    /**
     * Initialize outcome data collection
     */
    initializeOutcomeDataCollection() {
        if (!this.collectOutcomes) return;

        // Collect raid outcomes
        this.on('raidCompleted', (data) => {
            this.collectOutcomeSample({
                type: 'raid_outcome',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                outcome: data.success ? 'success' : 'failure',
                baseLayout: data.baseSnapshot,
                attackerInfo: {
                    playerCount: data.attackers.length,
                    weaponsUsed: data.weaponsUsed,
                    explosivesUsed: data.explosivesUsed
                },
                defenseEffectiveness: {
                    wallsDestroyed: data.wallsDestroyed,
                    trapsTriggered: data.trapsTriggered,
                    turretsActive: data.turretsActive,
                    timeToBreachCore: data.timeToBreachCore
                },
                resourcesLost: data.resourcesLost,
                resourcesDefended: data.resourcesDefended
            });
        });

        // Collect PvP encounter outcomes
        this.on('pvpEncounter', (data) => {
            this.collectOutcomeSample({
                type: 'pvp_encounter',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                outcome: data.outcome, // win, loss, escape
                baseInvolved: data.baseInvolved,
                playerActions: data.playerActions,
                environmentFactors: data.environmentFactors
            });
        });
    }

    /**
     * Initialize performance metrics collection
     */
    initializePerformanceDataCollection() {
        if (!this.collectPerformance) return;

        // Collect resource efficiency metrics
        setInterval(() => {
            if (!this.isCollecting) return;

            this.collectPerformanceSample({
                type: 'resource_efficiency',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                metrics: {
                    resourceGatherRate: this.calculateResourceGatherRate(),
                    storageUtilization: this.calculateStorageUtilization(),
                    buildingMaintenance: this.calculateMaintenanceCost(),
                    defenseReadiness: this.calculateDefenseReadiness()
                }
            });
        }, 60000); // Every minute

        // Collect AI performance metrics
        this.on('aiDecisionMade', (data) => {
            this.collectPerformanceSample({
                type: 'ai_performance',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                decisionType: data.decisionType,
                executionTime: data.executionTime,
                accuracy: data.accuracy,
                resourcesUsed: data.resourcesUsed,
                outcome: data.outcome
            });
        });
    }

    /**
     * Initialize user behavior data collection
     */
    initializeUserBehaviorCollection() {
        if (!this.collectUserBehavior) return;

        // Track building patterns
        this.on('userAction', (data) => {
            this.collectBehaviorSample({
                type: 'user_behavior',
                timestamp: Date.now(),
                sessionId: this.sessionId,
                action: data.action,
                context: data.context,
                preferences: {
                    buildingStyle: this.inferBuildingStyle(data),
                    riskTolerance: this.inferRiskTolerance(data),
                    resourcePriority: this.inferResourcePriority(data)
                }
            });
        });
    }

    /**
     * Collect a building-related data sample
     */
    collectBuildingSample(sample) {
        if (!this.isCollecting) return;

        const enrichedSample = {
            ...sample,
            category: 'building',
            features: this.extractBuildingFeatures(sample),
            labels: this.generateBuildingLabels(sample)
        };

        this.addToBuffer(enrichedSample);
        this.emit('data', enrichedSample);
    }

    /**
     * Collect an outcome-related data sample
     */
    collectOutcomeSample(sample) {
        if (!this.isCollecting) return;

        const enrichedSample = {
            ...sample,
            category: 'outcome',
            features: this.extractOutcomeFeatures(sample),
            labels: this.generateOutcomeLabels(sample)
        };

        this.addToBuffer(enrichedSample);
        this.emit('data', enrichedSample);
    }

    /**
     * Collect a performance-related data sample
     */
    collectPerformanceSample(sample) {
        if (!this.isCollecting) return;

        const enrichedSample = {
            ...sample,
            category: 'performance',
            features: this.extractPerformanceFeatures(sample),
            labels: this.generatePerformanceLabels(sample)
        };

        this.addToBuffer(enrichedSample);
        this.emit('data', enrichedSample);
    }

    /**
     * Collect a behavior-related data sample
     */
    collectBehaviorSample(sample) {
        if (!this.isCollecting) return;

        const enrichedSample = {
            ...sample,
            category: 'behavior',
            features: this.extractBehaviorFeatures(sample),
            labels: this.generateBehaviorLabels(sample)
        };

        this.addToBuffer(enrichedSample);
        this.emit('data', enrichedSample);
    }

    /**
     * Extract features from building samples
     */
    extractBuildingFeatures(sample) {
        return {
            buildingTypeEncoded: this.encodeBuildingType(sample.buildingType),
            positionNormalized: this.normalizePosition(sample.position),
            nearbyBuildingCount: sample.context?.nearbyBuildings?.length || 0,
            resourceAvailability: this.normalizeResources(sample.context?.resourcesAvailable),
            sequencePosition: sample.context?.buildingSequence || 0,
            timeOfDay: this.getTimeOfDay(sample.timestamp)
        };
    }

    /**
     * Extract features from outcome samples
     */
    extractOutcomeFeatures(sample) {
        const features = {
            outcomeSuccess: sample.outcome === 'success' ? 1 : 0,
            baseComplexity: this.calculateBaseComplexity(sample.baseLayout),
            defenseScore: this.calculateDefenseScore(sample.defenseEffectiveness),
            resourceValue: this.calculateResourceValue(sample.resourcesLost, sample.resourcesDefended)
        };

        if (sample.type === 'raid_outcome') {
            features.attackerStrength = this.calculateAttackerStrength(sample.attackerInfo);
            features.timeToBreachNormalized = this.normalizeTime(sample.defenseEffectiveness?.timeToBreachCore);
        }

        return features;
    }

    /**
     * Extract features from performance samples
     */
    extractPerformanceFeatures(sample) {
        if (sample.type === 'resource_efficiency') {
            return {
                gatherRate: sample.metrics.resourceGatherRate,
                storageUtilization: sample.metrics.storageUtilization,
                maintenanceCost: sample.metrics.buildingMaintenance,
                defenseReadiness: sample.metrics.defenseReadiness
            };
        }

        if (sample.type === 'ai_performance') {
            return {
                executionTimeNormalized: this.normalizeExecutionTime(sample.executionTime),
                accuracyScore: sample.accuracy,
                resourceEfficiency: this.calculateResourceEfficiency(sample.resourcesUsed),
                outcomeSuccess: sample.outcome === 'success' ? 1 : 0
            };
        }

        return {};
    }

    /**
     * Extract features from behavior samples
     */
    extractBehaviorFeatures(sample) {
        return {
            actionType: this.encodeActionType(sample.action),
            buildingStyleScore: this.encodeBuildingStyle(sample.preferences?.buildingStyle),
            riskToleranceScore: sample.preferences?.riskTolerance || this.calculateDefaultRiskTolerance(sample),
            resourcePriorityVector: this.encodeResourcePriority(sample.preferences?.resourcePriority),
            sessionTime: (sample.timestamp - this.sessionStartTime) / 1000 / 60 // minutes
        };
    }

    /**
     * Calculate default risk tolerance based on player behavior
     */
    calculateDefaultRiskTolerance(sample) {
        // Analyze player's building patterns to infer risk tolerance
        const defensiveActions = ['build_wall', 'build_turret', 'build_bunker'];
        const aggressiveActions = ['build_raid_base', 'build_forward_outpost'];
        
        if (defensiveActions.includes(sample.action)) {
            return 0.3; // Conservative player
        } else if (aggressiveActions.includes(sample.action)) {
            return 0.8; // Aggressive player
        }
        
        // Analyze resource allocation patterns
        const resourceRatio = sample.context?.resourceAllocation || {};
        const defenseRatio = (resourceRatio.defense || 0) / (resourceRatio.total || 1);
        
        return Math.max(0.1, Math.min(0.9, 0.5 + (defenseRatio - 0.3) * 0.5));
    }

    /**
     * Generate labels for training
     */
    generateBuildingLabels(sample) {
        return {
            patternType: this.inferPatternType(sample),
            effectiveness: this.predictEffectiveness(sample),
            optimalPlacement: this.isOptimalPlacement(sample)
        };
    }

    generateOutcomeLabels(sample) {
        return {
            success: sample.outcome === 'success' ? 1 : 0,
            defenseRating: this.calculateDefenseRating(sample),
            improvementNeeded: this.identifyImprovementAreas(sample)
        };
    }

    generatePerformanceLabels(sample) {
        return {
            efficiency: this.calculateEfficiencyScore(sample),
            optimization: this.identifyOptimizationOpportunities(sample)
        };
    }

    generateBehaviorLabels(sample) {
        return {
            playerType: this.classifyPlayerType(sample),
            skillLevel: this.estimateSkillLevel(sample),
            preferences: sample.preferences
        };
    }

    /**
     * Add sample to buffer
     */
    addToBuffer(sample) {
        this.dataBuffer.push(sample);
        
        if (this.dataBuffer.length > this.maxBufferSize) {
            // Remove oldest samples
            this.dataBuffer = this.dataBuffer.slice(-this.maxBufferSize);
        }
    }

    /**
     * Save collected data to storage
     */
    async saveCollectedData() {
        if (this.dataBuffer.length === 0) return;

        try {
            const dataToSave = {
                sessionId: this.sessionId,
                timestamp: Date.now(),
                sampleCount: this.dataBuffer.length,
                samples: [...this.dataBuffer]
            };

            // Save to IndexedDB
            await this.saveToIndexedDB(dataToSave);
            
            // Clear buffer after successful save
            this.dataBuffer = [];
            
            console.log(`Saved ${dataToSave.sampleCount} ML training samples`);
        } catch (error) {
            console.error('Failed to save ML data:', error);
        }
    }

    /**
     * Save data to IndexedDB
     */
    async saveToIndexedDB(data) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('MLTrainingData', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                const transaction = db.transaction(['samples'], 'readwrite');
                const store = transaction.objectStore('samples');
                
                const saveRequest = store.add(data);
                saveRequest.onsuccess = () => resolve();
                saveRequest.onerror = () => reject(saveRequest.error);
            };
            
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains('samples')) {
                    const store = db.createObjectStore('samples', { keyPath: 'sessionId' });
                    store.createIndex('timestamp', 'timestamp');
                }
            };
        });
    }

    /**
     * Load training data from storage
     */
    async loadTrainingData(limit = 1000) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('MLTrainingData', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                const transaction = db.transaction(['samples'], 'readonly');
                const store = transaction.objectStore('samples');
                const index = store.index('timestamp');
                
                const samples = [];
                const cursorRequest = index.openCursor(null, 'prev'); // Most recent first
                
                cursorRequest.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor && samples.length < limit) {
                        samples.push(...cursor.value.samples);
                        cursor.continue();
                    } else {
                        resolve(samples.slice(0, limit));
                    }
                };
                
                cursorRequest.onerror = () => reject(cursorRequest.error);
            };
        });
    }

    /**
     * Start auto-save timer
     */
    startAutoSave() {
        this.autoSaveTimer = setInterval(() => {
            if (this.dataBuffer.length > 0) {
                this.saveCollectedData();
            }
        }, this.saveInterval);
    }

    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `ml_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Event emitter functionality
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
     * Helper methods for feature extraction and encoding
     */
    encodeBuildingType(buildingType) {
        const types = ['foundation', 'wall', 'door', 'window', 'roof', 'stairs', 'furnace', 'workbench', 'storage', 'bed', 'turret', 'trap'];
        return types.indexOf(buildingType.toLowerCase()) + 1;
    }

    normalizePosition(position) {
        return {
            x: (position.x + 100) / 200, // Normalize to 0-1 range
            y: (position.y + 50) / 100,
            z: (position.z + 100) / 200
        };
    }

    normalizeResources(resources) {
        if (!resources) return { wood: 0, stone: 0, metal: 0 };
        const max = Math.max(resources.wood || 0, resources.stone || 0, resources.metal || 0, 1);
        return {
            wood: (resources.wood || 0) / max,
            stone: (resources.stone || 0) / max,
            metal: (resources.metal || 0) / max
        };
    }

    getTimeOfDay(timestamp) {
        const hour = new Date(timestamp).getHours();
        return hour / 24; // Normalize to 0-1
    }

    /**
     * Get data collection statistics
     */
    getStatistics() {
        return {
            sessionId: this.sessionId,
            isCollecting: this.isCollecting,
            bufferSize: this.dataBuffer.length,
            maxBufferSize: this.maxBufferSize,
            sessionDuration: this.sessionStartTime ? Date.now() - this.sessionStartTime : 0,
            categoryCounts: this.getCategoryCounts()
        };
    }

    getCategoryCounts() {
        const counts = { building: 0, outcome: 0, performance: 0, behavior: 0 };
        this.dataBuffer.forEach(sample => {
            if (counts.hasOwnProperty(sample.category)) {
                counts[sample.category]++;
            }
        });
        return counts;
    }

    /**
     * Cleanup and dispose
     */
    dispose() {
        this.stopCollection();
        this.eventListeners.clear();
        this.dataBuffer = [];
        console.log('ML Data Collector disposed');
    }
}

export default MLDataCollector;
