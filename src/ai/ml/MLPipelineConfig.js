/**
 * ML Pipeline Configuration
 * Connects JavaScript ML components with Python training
 */

export const MLPipelineConfig = {
    python: {
        trainingScript: 'ml_framework.py',
        dataCollection: 'ml_data_collector.py',
        modelExport: 'export_to_tfjs.py'
    },
    
    models: {
        patternRecognition: {
            path: '/models/pattern_recognition/model.json',
            updateInterval: 86400000, // 24 hours
            minDataPoints: 1000
        },
        defenseScoring: {
            path: '/models/defense_scoring/model.json',
            updateInterval: 172800000, // 48 hours
            minDataPoints: 500
        },
        resourceOptimization: {
            path: '/models/resource_optimization/model.json',
            updateInterval: 259200000, // 72 hours
            minDataPoints: 750
        }
    },
    
    training: {
        batchSize: 32,
        epochs: 50,
        validationSplit: 0.2,
        earlyStoppingPatience: 5
    },
    
    async checkModelUpdates() {
        // Check for model updates from Python training
        for (const [name, config] of Object.entries(this.models)) {
            const lastUpdate = localStorage.getItem(`lastUpdate_${name}`);
            const now = Date.now();
            
            if (!lastUpdate || now - parseInt(lastUpdate) > config.updateInterval) {
                console.log(`Model ${name} needs update`);
                // Trigger retraining or download new model
            }
        }
    }
};

export default MLPipelineConfig;
