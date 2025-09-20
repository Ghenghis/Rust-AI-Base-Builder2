/**
 * Neural Network-based Pattern Recognition for Rust Base Building
 * Analyzes base layouts and identifies optimal building patterns
 */

import * as tf from '@tensorflow/tfjs';

export class PatternRecognitionNet {
    constructor(options = {}) {
        this.inputSize = options.inputSize || 64; // 8x8 grid representation
        this.hiddenLayers = options.hiddenLayers || [128, 64, 32];
        this.outputSize = options.outputSize || 16; // Pattern categories
        this.learningRate = options.learningRate || 0.001;
        this.model = null;
        this.isTraining = false;
        this.trainingHistory = [];
        
        // Pattern categories for classification
        this.patternTypes = [
            'defensive_perimeter',
            'resource_cluster',
            'chokepoint_control',
            'layered_defense',
            'honeycomb_layout',
            'star_fortress',
            'compound_design',
            'raid_base',
            'farming_base',
            'pvp_base',
            'starter_base',
            'advanced_base',
            'trap_base',
            'bunker_design',
            'open_courtyard',
            'maze_layout'
        ];
    }

    /**
     * Initialize the neural network model
     */
    async initialize() {
        try {
            // Try to load existing model first
            await this.loadModel();
        } catch (error) {
            console.log('No existing model found, creating new one');
            this.createModel();
        }
    }

    /**
     * Create a new neural network model
     */
    createModel() {
        const model = tf.sequential();

        // Input layer - flattened grid representation
        model.add(tf.layers.dense({
            inputShape: [this.inputSize],
            units: this.hiddenLayers[0],
            activation: 'relu',
            kernelInitializer: 'heNormal'
        }));

        // Add dropout for regularization
        model.add(tf.layers.dropout({ rate: 0.3 }));

        // Hidden layers
        for (let i = 1; i < this.hiddenLayers.length; i++) {
            model.add(tf.layers.dense({
                units: this.hiddenLayers[i],
                activation: 'relu',
                kernelInitializer: 'heNormal'
            }));
            model.add(tf.layers.dropout({ rate: 0.2 }));
        }

        // Output layer - pattern classification
        model.add(tf.layers.dense({
            units: this.outputSize,
            activation: 'softmax'
        }));

        // Compile model
        model.compile({
            optimizer: tf.train.adam(this.learningRate),
            loss: 'categoricalCrossentropy',
            metrics: ['accuracy']
        });

        this.model = model;
        console.log('Pattern Recognition Neural Network created');
        this.model.summary();
    }

    /**
     * Preprocess base layout data for neural network input
     */
    preprocessBaseLayout(baseData) {
        // Convert base layout to grid representation
        const grid = new Array(8).fill(null).map(() => new Array(8).fill(0));
        
        if (baseData.entities) {
            baseData.entities.forEach(entity => {
                const x = Math.floor((entity.x + 100) / 25); // Normalize coordinates
                const z = Math.floor((entity.z + 100) / 25);
                
                if (x >= 0 && x < 8 && z >= 0 && z < 8) {
                    // Encode building type as numeric value
                    grid[x][z] = this.encodeBuildingType(entity.prefabName);
                }
            });
        }

        // Flatten grid to 1D array
        return grid.flat();
    }

    /**
     * Encode building types as numeric values
     */
    encodeBuildingType(prefabName) {
        const buildingTypes = {
            'foundation': 1,
            'wall': 2,
            'door': 3,
            'window': 4,
            'roof': 5,
            'stairs': 6,
            'furnace': 7,
            'workbench': 8,
            'storage': 9,
            'bed': 10,
            'turret': 11,
            'trap': 12,
            'gate': 13,
            'watchtower': 14,
            'bunker': 15
        };

        for (const [type, value] of Object.entries(buildingTypes)) {
            if (prefabName && prefabName.toLowerCase().includes(type)) {
                return value;
            }
        }
        return 0; // Unknown type
    }

    /**
     * Analyze a base layout and predict its pattern type
     */
    async analyzePattern(baseData) {
        if (!this.model) {
            throw new Error('Model not initialized. Call initialize() first.');
        }

        const input = this.preprocessBaseLayout(baseData);
        const inputTensor = tf.tensor2d([input]);

        try {
            const prediction = await this.model.predict(inputTensor);
            const probabilities = await prediction.data();
            
            // Get top 3 predictions
            const results = Array.from(probabilities)
                .map((prob, index) => ({
                    pattern: this.patternTypes[index],
                    confidence: prob,
                    description: this.getPatternDescription(this.patternTypes[index])
                }))
                .sort((a, b) => b.confidence - a.confidence)
                .slice(0, 3);

            inputTensor.dispose();
            prediction.dispose();

            return {
                primaryPattern: results[0],
                alternativePatterns: results.slice(1),
                analysisMetadata: {
                    inputSize: input.length,
                    buildingCount: input.filter(x => x > 0).length,
                    timestamp: new Date().toISOString()
                }
            };
        } catch (error) {
            inputTensor.dispose();
            throw error;
        }
    }

    /**
     * Get description for pattern type
     */
    getPatternDescription(patternType) {
        const descriptions = {
            'defensive_perimeter': 'Strong outer walls with defensive structures',
            'resource_cluster': 'Centralized resource storage and processing',
            'chokepoint_control': 'Strategic control of narrow passages',
            'layered_defense': 'Multiple defensive rings and fallback positions',
            'honeycomb_layout': 'Hexagonal room arrangement for efficiency',
            'star_fortress': 'Star-shaped defensive configuration',
            'compound_design': 'Multiple connected building clusters',
            'raid_base': 'Optimized for offensive operations',
            'farming_base': 'Focused on resource generation',
            'pvp_base': 'Designed for player vs player combat',
            'starter_base': 'Basic beginner-friendly layout',
            'advanced_base': 'Complex multi-purpose design',
            'trap_base': 'Incorporates defensive traps and surprises',
            'bunker_design': 'Underground or heavily fortified structure',
            'open_courtyard': 'Central open area with surrounding buildings',
            'maze_layout': 'Complex pathways to confuse attackers'
        };
        return descriptions[patternType] || 'Unknown pattern type';
    }

    /**
     * Train the model with new data
     */
    async trainModel(trainingData, validationData = null, epochs = 50) {
        if (!this.model) {
            this.createModel();
        }

        this.isTraining = true;
        console.log(`Starting training with ${trainingData.length} samples`);

        try {
            // Prepare training data
            const inputs = trainingData.map(sample => this.preprocessBaseLayout(sample.baseData));
            const labels = trainingData.map(sample => this.encodePatternLabel(sample.patternType));

            const inputTensor = tf.tensor2d(inputs);
            const labelTensor = tf.tensor2d(labels);

            // Prepare validation data if provided
            let validationTensors = null;
            if (validationData && validationData.length > 0) {
                const valInputs = validationData.map(sample => this.preprocessBaseLayout(sample.baseData));
                const valLabels = validationData.map(sample => this.encodePatternLabel(sample.patternType));
                validationTensors = [tf.tensor2d(valInputs), tf.tensor2d(valLabels)];
            }

            // Training configuration
            const config = {
                epochs: epochs,
                batchSize: 32,
                validationData: validationTensors,
                shuffle: true,
                callbacks: {
                    onEpochEnd: (epoch, logs) => {
                        console.log(`Epoch ${epoch + 1}/${epochs} - Loss: ${logs.loss.toFixed(4)}, Accuracy: ${logs.acc.toFixed(4)}`);
                        this.trainingHistory.push({
                            epoch: epoch + 1,
                            loss: logs.loss,
                            accuracy: logs.acc,
                            valLoss: logs.val_loss,
                            valAccuracy: logs.val_acc
                        });
                    }
                }
            };

            // Train the model
            const history = await this.model.fit(inputTensor, labelTensor, config);

            // Cleanup tensors
            inputTensor.dispose();
            labelTensor.dispose();
            if (validationTensors) {
                validationTensors[0].dispose();
                validationTensors[1].dispose();
            }

            this.isTraining = false;
            console.log('Training completed successfully');

            // Save the trained model
            await this.saveModel();

            return {
                success: true,
                finalLoss: history.history.loss[history.history.loss.length - 1],
                finalAccuracy: history.history.acc[history.history.acc.length - 1],
                epochs: epochs,
                trainingHistory: this.trainingHistory
            };

        } catch (error) {
            this.isTraining = false;
            console.error('Training failed:', error);
            throw error;
        }
    }

    /**
     * Encode pattern label as one-hot vector
     */
    encodePatternLabel(patternType) {
        const oneHot = new Array(this.outputSize).fill(0);
        const index = this.patternTypes.indexOf(patternType);
        if (index !== -1) {
            oneHot[index] = 1;
        }
        return oneHot;
    }

    /**
     * Save the trained model
     */
    async saveModel() {
        if (!this.model) {
            throw new Error('No model to save');
        }

        try {
            await this.model.save('indexeddb://pattern-recognition-model');
            console.log('Model saved successfully');
        } catch (error) {
            console.error('Failed to save model:', error);
            throw error;
        }
    }

    /**
     * Load a previously saved model
     */
    async loadModel() {
        try {
            this.model = await tf.loadLayersModel('indexeddb://pattern-recognition-model');
            console.log('Model loaded successfully');
        } catch (error) {
            console.error('Failed to load model:', error);
            throw error;
        }
    }

    /**
     * Get model performance metrics
     */
    getModelMetrics() {
        if (!this.trainingHistory.length) {
            return null;
        }

        const latest = this.trainingHistory[this.trainingHistory.length - 1];
        return {
            currentAccuracy: latest.accuracy,
            currentLoss: latest.loss,
            validationAccuracy: latest.valAccuracy,
            validationLoss: latest.valLoss,
            totalEpochs: this.trainingHistory.length,
            isTraining: this.isTraining
        };
    }

    /**
     * Generate recommendations based on pattern analysis
     */
    generateRecommendations(analysisResult) {
        const pattern = analysisResult.primaryPattern;
        const recommendations = [];

        switch (pattern.pattern) {
            case 'defensive_perimeter':
                recommendations.push('Consider adding more turrets at corners');
                recommendations.push('Ensure all walls are upgraded to metal');
                break;
            case 'resource_cluster':
                recommendations.push('Add more storage boxes for better organization');
                recommendations.push('Consider separating high-value items');
                break;
            case 'chokepoint_control':
                recommendations.push('Add traps near chokepoints');
                recommendations.push('Consider multiple fallback positions');
                break;
            default:
                recommendations.push('Base pattern recognized, consider optimizing layout');
        }

        return {
            pattern: pattern.pattern,
            confidence: pattern.confidence,
            recommendations: recommendations,
            suggestedImprovements: this.getSuggestedImprovements(pattern.pattern)
        };
    }

    /**
     * Get suggested improvements for specific patterns
     */
    getSuggestedImprovements(patternType) {
        const improvements = {
            'defensive_perimeter': [
                'Add overlapping fields of fire',
                'Create multiple entry/exit points',
                'Consider underground tunnels'
            ],
            'resource_cluster': [
                'Implement better access control',
                'Add redundant storage systems',
                'Consider distributed backup storage'
            ],
            'starter_base': [
                'Plan for future expansion',
                'Add basic defensive measures',
                'Optimize resource placement'
            ]
        };

        return improvements[patternType] || ['Continue optimizing current design'];
    }

    /**
     * Dispose of the model and free memory
     */
    dispose() {
        if (this.model) {
            this.model.dispose();
            this.model = null;
        }
        console.log('Pattern Recognition Neural Network disposed');
    }
}

export default PatternRecognitionNet;
