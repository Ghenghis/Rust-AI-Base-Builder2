/**
 * Machine Learning Training Pipeline
 * Orchestrates the training of various ML models for Rust base building
 */

import * as tf from '@tensorflow/tfjs';
import PatternRecognitionNet from '../neural-networks/PatternRecognitionNet.js';
import MLDataCollector from './MLDataCollector.js';
import BaseLayoutGA from '../genetic-algorithms/BaseLayoutGA.js';
import QLearningAgent from '../reinforcement-learning/QLearningAgent.js';

export class TrainingPipeline {
    constructor(options = {}) {
        this.batchSize = options.batchSize || 32;
        this.validationSplit = options.validationSplit || 0.2;
        this.maxTrainingTime = options.maxTrainingTime || 300000; // 5 minutes
        this.autoSave = options.autoSave !== false;
        
        this.models = new Map();
        this.trainingHistory = new Map();
        this.isTraining = false;
        this.currentTrainingSession = null;
        
        // Initialize components
        this.dataCollector = new MLDataCollector({
            collectBuilding: true,
            collectOutcomes: true,
            collectPerformance: true,
            collectUserBehavior: true
        });
        
        this.patternNet = new PatternRecognitionNet();
        this.geneticAlgorithm = new BaseLayoutGA();
        this.qLearningAgent = new QLearningAgent();
        
        this.trainingQueue = [];
        this.trainingResults = [];
    }

    /**
     * Initialize the training pipeline
     */
    async initialize() {
        console.log('Initializing ML Training Pipeline...');
        
        try {
            // Initialize TensorFlow.js backend
            await tf.ready();
            console.log(`TensorFlow.js backend: ${tf.getBackend()}`);
            
            // Initialize pattern recognition network
            await this.patternNet.initialize();
            this.models.set('patternRecognition', this.patternNet);
            
            // Initialize Q-learning agent
            await this.qLearningAgent.loadModel();
            this.models.set('qLearning', this.qLearningAgent);
            
            // Initialize genetic algorithm
            this.models.set('geneticAlgorithm', this.geneticAlgorithm);
            
            console.log('ML Training Pipeline initialized successfully');
            return true;
            
        } catch (error) {
            console.error('Failed to initialize ML Training Pipeline:', error);
            throw error;
        }
    }

    /**
     * Start comprehensive training session
     */
    // TODO: Consider extracting helper methods to reduce complexity
    // TODO: Consider extracting helper methods to reduce complexity
    async startTrainingSession(options = {}) {
        if (this.isTraining) {
            throw new Error('Training session already in progress');
        }

        this.isTraining = true;
        this.currentTrainingSession = {
            id: this.generateSessionId(),
            startTime: Date.now(),
            options: options,
            results: {},
            status: 'running'
        };

        console.log(`Starting ML training session: ${this.currentTrainingSession.id}`);

        try {
            // Load training data
            const trainingData = await this.loadTrainingData();
            console.log(`Loaded ${trainingData.length} training samples`);

            if (trainingData.length < 10) {
                throw new Error('Insufficient training data. Need at least 10 samples.');
            }

            // Split data for different training tasks
            const datasets = this.prepareDatasets(trainingData);

            // Train models in parallel where possible
            const trainingPromises = [];

            // Pattern Recognition Training
            if (options.trainPatternRecognition !== false && datasets.patternData.length > 0) {
                trainingPromises.push(this.trainPatternRecognition(datasets.patternData));
            }

            // Genetic Algorithm Optimization
            if (options.trainGeneticAlgorithm !== false) {
                trainingPromises.push(this.runGeneticOptimization(options.gaOptions));
            }

            // Q-Learning Training
            if (options.trainQLearning !== false && datasets.reinforcementData.length > 0) {
                trainingPromises.push(this.trainQLearning(datasets.reinforcementData));
            }

            // Wait for all training to complete
            const results = await Promise.allSettled(trainingPromises);
            
            // Process results
            this.currentTrainingSession.results = this.processTrainingResults(results);
            this.currentTrainingSession.status = 'completed';
            this.currentTrainingSession.endTime = Date.now();
            this.currentTrainingSession.duration = this.currentTrainingSession.endTime - this.currentTrainingSession.startTime;

            // Save session results
            this.trainingResults.push({ ...this.currentTrainingSession });

            console.log(`Training session completed in ${this.currentTrainingSession.duration / 1000}s`);
            
            return this.currentTrainingSession.results;

        } catch (error) {
            this.currentTrainingSession.status = 'failed';
            this.currentTrainingSession.error = error.message;
            console.error('Training session failed:', error);
            throw error;
        } finally {
            this.isTraining = false;
        }
    }

    /**
     * Load training data from various sources
     */
    async loadTrainingData() {
        const dataSources = [];

        // Load from data collector
        try {
            const collectedData = await this.dataCollector.loadTrainingData(1000);
            dataSources.push(...collectedData);
        } catch (error) {
            console.warn('Failed to load collected data:', error);
        }

        // Load from JSON base files
        try {
            const jsonData = await this.loadJSONBaseData();
            dataSources.push(...jsonData);
        } catch (error) {
            console.warn('Failed to load JSON base data:', error);
        }

        // Generate synthetic data if needed
        if (dataSources.length < 50) {
            console.log('Generating synthetic training data...');
            const syntheticData = this.generateSyntheticData(100);
            dataSources.push(...syntheticData);
        }

        return dataSources;
    }

    /**
     * Load base data from JSON files
     */
    async loadJSONBaseData() {
        const jsonData = [];
        
        try {
            // This would typically load from the Bases/ directory
            const baseFiles = [
                'ApocFurn.json', 'BunkerBase1.json', 'Cozy PVE House Build.json', 'Mabel 1.json'
            ];

            for (const filename of baseFiles) {
                try {
                    const response = await fetch(`/Bases/${filename}`);
                    if (response.ok) {
                        const baseData = await response.json();
                        jsonData.push({
                            category: 'building',
                            type: 'base_layout',
                            baseData: baseData,
                            patternType: this.inferPatternFromFilename(filename),
                            source: 'json_file',
                            timestamp: Date.now()
                        });
                    }
                } catch (error) {
                    console.warn(`Failed to load ${filename}:`, error);
                }
            }
        } catch (error) {
            console.warn('Failed to load JSON base data:', error);
        }

        return jsonData;
    }

    /**
     * Generate synthetic training data
     */
    generateSyntheticData(count) {
        const syntheticData = [];
        const patternTypes = [
            'defensive_perimeter', 'resource_cluster', 'starter_base', 
            'pvp_base', 'farming_base', 'bunker_design'
        ];

        for (let i = 0; i < count; i++) {
            const patternType = patternTypes[Math.floor(Math.random() * patternTypes.length)];
            const baseData = this.generateSyntheticBase(patternType);
            
            syntheticData.push({
                category: 'building',
                type: 'base_layout',
                baseData: baseData,
                patternType: patternType,
                source: 'synthetic',
                timestamp: Date.now(),
                features: this.extractSyntheticFeatures(baseData),
                labels: { patternType: patternType }
            });
        }

        return syntheticData;
    }

    /**
     * Generate synthetic base layout
     */
    generateSyntheticBase(patternType) {
        const entities = [];
        const buildingCounts = {
            'defensive_perimeter': { wall: 20, turret: 4, gate: 2, foundation: 15 },
            'resource_cluster': { storage: 8, furnace: 3, workbench: 2, foundation: 12 },
            'starter_base': { foundation: 6, wall: 8, door: 2, storage: 2 },
            'pvp_base': { wall: 15, turret: 6, trap: 4, foundation: 10 },
            'farming_base': { storage: 10, furnace: 4, foundation: 8, wall: 6 },
            'bunker_design': { foundation: 20, wall: 25, door: 1, storage: 4 }
        };

        const counts = buildingCounts[patternType] || buildingCounts['starter_base'];
        
        Object.entries(counts).forEach(([buildingType, count]) => {
            for (let i = 0; i < count; i++) {
                entities.push({
                    prefabName: buildingType,
                    x: (Math.random() - 0.5) * 200,
                    y: 0,
                    z: (Math.random() - 0.5) * 200,
                    rotationY: Math.floor(Math.random() * 4) * 90
                });
            }
        });

        return { entities };
    }

    /**
     * Prepare datasets for different training tasks
     */
    prepareDatasets(trainingData) {
        const datasets = {
            patternData: [],
            reinforcementData: [],
            outcomeData: [],
            behaviorData: []
        };

        trainingData.forEach(sample => {
            switch (sample.category) {
                case 'building':
                    if (sample.patternType) {
                        datasets.patternData.push(sample);
                    }
                    break;
                case 'outcome':
                    datasets.outcomeData.push(sample);
                    datasets.reinforcementData.push(sample);
                    break;
                case 'behavior':
                    datasets.behaviorData.push(sample);
                    break;
                case 'performance':
                    datasets.reinforcementData.push(sample);
                    break;
            }
        });

        return datasets;
    }

    /**
     * Train pattern recognition neural network
     */
    async trainPatternRecognition(patternData) {
        console.log(`Training Pattern Recognition with ${patternData.length} samples`);
        
        const validationSize = Math.floor(patternData.length * this.validationSplit);
        const trainingSize = patternData.length - validationSize;
        
        const trainingSet = patternData.slice(0, trainingSize);
        const validationSet = patternData.slice(trainingSize);
        
        const epochs = Math.min(50, Math.max(10, Math.floor(trainingSize / 10)));
        
        try {
            const result = await this.patternNet.trainModel(trainingSet, validationSet, epochs);
            
            return {
                model: 'patternRecognition',
                success: result.success,
                finalAccuracy: result.finalAccuracy,
                finalLoss: result.finalLoss,
                epochs: epochs,
                trainingSize: trainingSize,
                validationSize: validationSize
            };
        } catch (error) {
            console.error('Pattern recognition training failed:', error);
            return {
                model: 'patternRecognition',
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Run genetic algorithm optimization
     */
    async runGeneticOptimization(options = {}) {
        console.log('Running Genetic Algorithm optimization');
        
        const gaOptions = {
            populationSize: options.populationSize || 30,
            generations: options.generations || 50,
            mutationRate: options.mutationRate || 0.1,
            ...options
        };
        
        this.geneticAlgorithm = new BaseLayoutGA(gaOptions);
        
        try {
            const result = await this.geneticAlgorithm.run();
            
            return {
                model: 'geneticAlgorithm',
                success: true,
                bestFitness: result.bestLayout.fitness,
                generations: result.finalGeneration,
                convergenceData: result.convergenceData,
                bestLayout: result.bestLayout
            };
        } catch (error) {
            console.error('Genetic algorithm optimization failed:', error);
            return {
                model: 'geneticAlgorithm',
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Train Q-learning agent
     */
    async trainQLearning(reinforcementData) {
        console.log(`Training Q-Learning with ${reinforcementData.length} samples`);
        
        try {
            // Convert data to experience format
            const experiences = this.convertToExperiences(reinforcementData);
            
            if (experiences.length === 0) {
                throw new Error('No valid experiences for Q-learning training');
            }
            
            const avgLoss = this.qLearningAgent.trainBatch(experiences);
            
            return {
                model: 'qLearning',
                success: true,
                averageLoss: avgLoss,
                experienceCount: experiences.length,
                episodeCount: this.qLearningAgent.episodeCount
            };
        } catch (error) {
            console.error('Q-learning training failed:', error);
            return {
                model: 'qLearning',
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Convert training data to Q-learning experiences
     */
    convertToExperiences(data) {
        const experiences = [];
        
        data.forEach(sample => {
            if (sample.type === 'ai_performance' && sample.outcome) {
                experiences.push({
                    state: { grid: this.createGridFromSample(sample) },
                    action: this.encodeAction(sample.decisionType),
                    reward: sample.outcome === 'success' ? 1 : -1,
                    nextState: { grid: this.createGridFromSample(sample) },
                    done: true
                });
            }
        });
        
        return experiences;
    }

    /**
     * Process training results
     */
    processTrainingResults(results) {
        const processedResults = {
            summary: {
                totalModels: results.length,
                successful: 0,
                failed: 0
            },
            models: {}
        };

        results.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                processedResults.summary.successful++;
                processedResults.models[result.value.model] = result.value;
            } else {
                processedResults.summary.failed++;
                console.error(`Training failed for model ${index}:`, result.reason);
            }
        });

        return processedResults;
    }

    /**
     * Evaluate all trained models
     */
    async evaluateModels() {
        const evaluationResults = {};

        // Evaluate pattern recognition
        if (this.models.has('patternRecognition')) {
            evaluationResults.patternRecognition = this.patternNet.getModelMetrics();
        }

        // Evaluate genetic algorithm
        if (this.models.has('geneticAlgorithm')) {
            evaluationResults.geneticAlgorithm = this.geneticAlgorithm.getStatistics();
        }

        // Evaluate Q-learning
        if (this.models.has('qLearning')) {
            evaluationResults.qLearning = this.qLearningAgent.getStatistics();
        }

        return evaluationResults;
    }

    /**
     * Save all trained models
     */
    async saveModels() {
        const saveResults = {};

        try {
            if (this.models.has('patternRecognition')) {
                await this.patternNet.saveModel();
                saveResults.patternRecognition = 'saved';
            }

            if (this.models.has('qLearning')) {
                await this.qLearningAgent.saveModel();
                saveResults.qLearning = 'saved';
            }

            // Genetic algorithm results are typically used immediately
            saveResults.geneticAlgorithm = 'results_available';

            console.log('All models saved successfully');
            return saveResults;
        } catch (error) {
            console.error('Failed to save models:', error);
            throw error;
        }
    }

    /**
     * Get comprehensive training pipeline status
     */
    getStatus() {
        return {
            isTraining: this.isTraining,
            currentSession: this.currentTrainingSession,
            modelsLoaded: Array.from(this.models.keys()),
            trainingHistory: this.trainingResults.slice(-10), // Last 10 sessions
            queueLength: this.trainingQueue.length,
            dataCollectorStats: this.dataCollector.getStatistics()
        };
    }

    /**
     * Generate training report
     */
    generateTrainingReport() {
        const report = {
            timestamp: new Date().toISOString(),
            pipelineStatus: this.getStatus(),
            modelEvaluations: {},
            recommendations: []
        };

        // Add model evaluations
        this.models.forEach((model, name) => {
            if (name === 'patternRecognition') {
                report.modelEvaluations[name] = this.patternNet.getModelMetrics();
            } else if (name === 'qLearning') {
                report.modelEvaluations[name] = this.qLearningAgent.getStatistics();
            } else if (name === 'geneticAlgorithm') {
                report.modelEvaluations[name] = this.geneticAlgorithm.getStatistics();
            }
        });

        // Generate recommendations
        report.recommendations = this.generateRecommendations(report);

        return report;
    }

    /**
     * Generate training recommendations
     */
    generateRecommendations(report) {
        const recommendations = [];

        // Check data availability
        const dataStats = this.dataCollector.getStatistics();
        if (dataStats.bufferSize < 100) {
            recommendations.push({
                type: 'data_collection',
                priority: 'high',
                message: 'Insufficient training data. Consider collecting more gameplay data.'
            });
        }

        // Check model performance
        Object.entries(report.modelEvaluations).forEach(([modelName, metrics]) => {
            if (modelName === 'patternRecognition' && metrics?.currentAccuracy < 0.7) {
                recommendations.push({
                    type: 'model_performance',
                    priority: 'medium',
                    message: `Pattern recognition accuracy is low (${(metrics.currentAccuracy * 100).toFixed(1)}%). Consider retraining with more data.`
                });
            }
        });

        return recommendations;
    }

    /**
     * Helper methods
     */
    generateSessionId() {
        return `training_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    inferPatternFromFilename(filename) {
        const patterns = {
            'bunker': 'bunker_design',
            'pvp': 'pvp_base',
            'pve': 'farming_base',
            'cozy': 'starter_base',
            'apoc': 'defensive_perimeter'
        };

        const lowerName = filename.toLowerCase();
        for (const [key, pattern] of Object.entries(patterns)) {
            if (lowerName.includes(key)) {
                return pattern;
            }
        }
        return 'starter_base';
    }

    createGridFromSample(sample) {
        // Create 8x8 grid representation from sample data
        const grid = Array(8).fill(null).map(() => Array(8).fill(null));
        // Implementation would populate grid based on sample data
        return grid;
    }

    encodeAction(decisionType) {
        const actionMap = {
            'place_foundation': 0,
            'place_wall': 1,
            'place_door': 2,
            'place_turret': 3,
            'finish': 99
        };
        return actionMap[decisionType] || 0;
    }

    extractSyntheticFeatures(baseData) {
        return {
            buildingCount: baseData.entities?.length || 0,
            complexity: Math.min(1, (baseData.entities?.length || 0) / 50),
            hasDefenses: baseData.entities?.some(e => ['turret', 'trap', 'wall'].includes(e.prefabName)) || false
        };
    }

    /**
     * Cleanup and dispose
     */
    dispose() {
        this.isTraining = false;
        this.models.clear();
        this.trainingHistory.clear();
        this.trainingQueue = [];
        this.trainingResults = [];
        
        if (this.dataCollector) {
            this.dataCollector.dispose();
        }
        
        if (this.patternNet) {
            this.patternNet.dispose();
        }
        
        if (this.qLearningAgent) {
            this.qLearningAgent.dispose();
        }
        
        console.log('Training Pipeline disposed');
    }
}

export default TrainingPipeline;
