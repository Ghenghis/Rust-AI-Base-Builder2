/**
 * Phase 4 Machine Learning Integration Test Suite
 * Comprehensive testing of ML components including neural networks, genetic algorithms, and reinforcement learning
 */

import PatternRecognitionNet from './src/ai/ml/neural-networks/PatternRecognitionNet.js';
import BaseLayoutGA from './src/ai/ml/genetic-algorithms/BaseLayoutGA.js';
import QLearningAgent from './src/ai/ml/reinforcement-learning/QLearningAgent.js';
import TrainingPipeline from './src/ai/ml/training/TrainingPipeline.js';
import AdaptiveLearningSystem from './src/ai/ml/AdaptiveLearningSystem.js';
import MLDataCollector from './src/ai/ml/training/MLDataCollector.js';

class Phase4MLIntegrationTest {
    constructor() {
        this.testResults = {
            patternRecognition: { passed: 0, failed: 0, tests: [] },
            geneticAlgorithm: { passed: 0, failed: 0, tests: [] },
            qLearning: { passed: 0, failed: 0, tests: [] },
            trainingPipeline: { passed: 0, failed: 0, tests: [] },
            adaptiveLearning: { passed: 0, failed: 0, tests: [] },
            dataCollection: { passed: 0, failed: 0, tests: [] },
            integration: { passed: 0, failed: 0, tests: [] }
        };
        
        this.performanceMetrics = {
            patternRecognitionSpeed: [],
            gaOptimizationTime: [],
            qLearningTrainingTime: [],
            memoryUsage: [],
            accuracyScores: []
        };
        
        this.startTime = Date.now();
    }

    /**
     * Run comprehensive Phase 4 ML integration tests
     */
    async runAllTests() {
        console.log('🚀 Starting Phase 4 ML Integration Tests...\n');
        
        try {
            // Test individual ML components
            await this.testPatternRecognition();
            await this.testGeneticAlgorithm();
            await this.testQLearning();
            await this.testDataCollection();
            await this.testTrainingPipeline();
            await this.testAdaptiveLearning();
            
            // Test integration scenarios
            await this.testMLIntegration();
            
            // Performance benchmarks
            await this.runPerformanceBenchmarks();
            
            // Generate comprehensive report
            const report = this.generateTestReport();
            console.log('\n📊 Phase 4 ML Integration Test Results:');
            console.log(report);
            
            return report;
            
        } catch (error) {
            console.error('❌ Phase 4 ML Integration Tests failed:', error);
            throw error;
        }
    }

    /**
     * Test Pattern Recognition Neural Network
     */
    async testPatternRecognition() {
        console.log('🧠 Testing Pattern Recognition Neural Network...');
        
        const patternNet = new PatternRecognitionNet();
        
        // Test 1: Initialization
        await this.runTest('patternRecognition', 'Initialization', async () => {
            await patternNet.initialize();
            return patternNet.model !== null;
        });
        
        // Test 2: Pattern Analysis
        await this.runTest('patternRecognition', 'Pattern Analysis', async () => {
            const testBase = this.createTestBaseData('defensive_perimeter');
            const startTime = Date.now();
            
            const result = await patternNet.analyzePattern(testBase);
            const analysisTime = Date.now() - startTime;
            
            this.performanceMetrics.patternRecognitionSpeed.push(analysisTime);
            
            return result && 
                   result.primaryPattern && 
                   result.primaryPattern.confidence > 0 &&
                   analysisTime < 1000; // Should complete within 1 second
        });
        
        // Test 3: Training with synthetic data
        await this.runTest('patternRecognition', 'Training', async () => {
            const trainingData = this.generateSyntheticTrainingData(20);
            const result = await patternNet.trainModel(trainingData, null, 5);
            
            this.performanceMetrics.accuracyScores.push(result.finalAccuracy);
            
            return result.success && result.finalAccuracy > 0.3; // Reasonable accuracy for small dataset
        });
        
        // Test 4: Recommendations
        await this.runTest('patternRecognition', 'Recommendations', async () => {
            const testBase = this.createTestBaseData('starter_base');
            const analysis = await patternNet.analyzePattern(testBase);
            const recommendations = patternNet.generateRecommendations(analysis);
            
            return recommendations && 
                   recommendations.recommendations.length > 0 &&
                   recommendations.suggestedImprovements.length > 0;
        });
        
        patternNet.dispose();
    }

    /**
     * Test Genetic Algorithm Optimization
     */
    async testGeneticAlgorithm() {
        console.log('🧬 Testing Genetic Algorithm Optimization...');
        
        const ga = new BaseLayoutGA({
            populationSize: 10,
            generations: 5,
            gridSize: { width: 8, height: 8 }
        });
        
        // Test 1: Initialization
        await this.runTest('geneticAlgorithm', 'Initialization', async () => {
            ga.initialize();
            return ga.population.length === 10 && ga.generation === 0;
        });
        
        // Test 2: Evolution
        await this.runTest('geneticAlgorithm', 'Evolution', async () => {
            const initialFitness = ga.bestIndividual?.fitness || 0;
            ga.evolve();
            const newFitness = ga.bestIndividual?.fitness || 0;
            
            return ga.generation === 1 && newFitness >= initialFitness;
        });
        
        // Test 3: Full optimization run
        await this.runTest('geneticAlgorithm', 'Full Optimization', async () => {
            const startTime = Date.now();
            const result = await ga.run();
            const optimizationTime = Date.now() - startTime;
            
            this.performanceMetrics.gaOptimizationTime.push(optimizationTime);
            
            return result && 
                   result.bestLayout && 
                   result.bestLayout.fitness > 0 &&
                   optimizationTime < 10000; // Should complete within 10 seconds
        });
        
        // Test 4: Layout export
        await this.runTest('geneticAlgorithm', 'Layout Export', async () => {
            const exportedLayout = ga.exportBestLayout();
            
            return exportedLayout && 
                   exportedLayout.entities && 
                   exportedLayout.entities.length > 0 &&
                   exportedLayout.metadata;
        });
    }

    /**
     * Test Q-Learning Agent
     */
    async testQLearning() {
        console.log('🎯 Testing Q-Learning Agent...');
        
        const qAgent = new QLearningAgent({
            stateSize: 16,
            actionSize: 20,
            learningRate: 0.1
        });
        
        // Test 1: Action selection
        await this.runTest('qLearning', 'Action Selection', async () => {
            const testState = { grid: this.createTestGrid() };
            const action = qAgent.selectAction(testState);
            
            return typeof action === 'number' && action >= 0 && action < 20;
        });
        
        // Test 2: Q-value updates
        await this.runTest('qLearning', 'Q-Value Updates', async () => {
            const state = { grid: this.createTestGrid() };
            const action = 0;
            const reward = 1.0;
            const nextState = { grid: this.createTestGrid() };
            
            const initialQ = qAgent.getQValue(qAgent.stateToFeatures(state), action);
            const tdError = qAgent.updateQValue(qAgent.stateToFeatures(state), action, reward, nextState, false);
            const newQ = qAgent.getQValue(qAgent.stateToFeatures(state), action);
            
            return tdError >= 0 && newQ !== initialQ;
        });
        
        // Test 3: Episode simulation
        await this.runTest('qLearning', 'Episode Simulation', async () => {
            const initialState = { grid: this.createTestGrid() };
            const action = qAgent.startEpisode(initialState);
            
            const stepResult = qAgent.step(action, 0.5, initialState, true);
            
            return qAgent.episodeCount === 1 && 
                   qAgent.currentEpisode.done === true;
        });
        
        // Test 4: Batch training
        await this.runTest('qLearning', 'Batch Training', async () => {
            const experiences = this.generateQLearningExperiences(10);
            const startTime = Date.now();
            
            const avgLoss = qAgent.trainBatch(experiences);
            const trainingTime = Date.now() - startTime;
            
            this.performanceMetrics.qLearningTrainingTime.push(trainingTime);
            
            return avgLoss >= 0 && trainingTime < 1000;
        });
        
        qAgent.dispose();
    }

    /**
     * Test Data Collection System
     */
    async testDataCollection() {
        console.log('📊 Testing ML Data Collection...');
        
        const dataCollector = new MLDataCollector({
            maxBufferSize: 50,
            autoSave: false
        });
        
        // Test 1: Data collection startup
        await this.runTest('dataCollection', 'Startup', async () => {
            dataCollector.startCollection();
            return dataCollector.isCollecting === true;
        });
        
        // Test 2: Building data collection
        await this.runTest('dataCollection', 'Building Data', async () => {
            const buildingData = {
                prefabName: 'foundation',
                x: 10, y: 0, z: 10,
                rotation: 0,
                resources: { wood: 1000, stone: 500 },
                baseSize: 'medium',
                sequenceNumber: 1
            };
            
            dataCollector.emit('buildingPlaced', buildingData);
            
            return dataCollector.dataBuffer.length > 0;
        });
        
        // Test 3: Outcome data collection
        await this.runTest('dataCollection', 'Outcome Data', async () => {
            const outcomeData = {
                success: true,
                baseSnapshot: this.createTestBaseData('pvp_base'),
                attackers: [{ id: 1 }],
                weaponsUsed: ['ak47'],
                explosivesUsed: ['c4'],
                wallsDestroyed: 3,
                trapsTriggered: 1,
                turretsActive: 2,
                timeToBreachCore: 120000,
                resourcesLost: { wood: 500 },
                resourcesDefended: { stone: 1000 }
            };
            
            dataCollector.emit('raidCompleted', outcomeData);
            
            return dataCollector.dataBuffer.length > 1;
        });
        
        // Test 4: Statistics
        await this.runTest('dataCollection', 'Statistics', async () => {
            const stats = dataCollector.getStatistics();
            
            return stats && 
                   stats.bufferSize > 0 &&
                   stats.categoryCounts &&
                   typeof stats.sessionDuration === 'number';
        });
        
        dataCollector.dispose();
    }

    /**
     * Test Training Pipeline
     */
    async testTrainingPipeline() {
        console.log('🔄 Testing ML Training Pipeline...');
        
        const pipeline = new TrainingPipeline({
            batchSize: 8,
            maxTrainingTime: 30000
        });
        
        // Test 1: Pipeline initialization
        await this.runTest('trainingPipeline', 'Initialization', async () => {
            await pipeline.initialize();
            return pipeline.models.size > 0;
        });
        
        // Test 2: Data loading
        await this.runTest('trainingPipeline', 'Data Loading', async () => {
            const trainingData = await pipeline.loadTrainingData();
            return Array.isArray(trainingData) && trainingData.length > 0;
        });
        
        // Test 3: Training session (limited scope for testing)
        await this.runTest('trainingPipeline', 'Training Session', async () => {
            const options = {
                trainPatternRecognition: true,
                trainGeneticAlgorithm: false, // Skip GA for speed
                trainQLearning: false // Skip QL for speed
            };
            
            const results = await pipeline.startTrainingSession(options);
            
            return results && 
                   results.summary &&
                   results.summary.totalModels >= 0;
        });
        
        // Test 4: Model evaluation
        await this.runTest('trainingPipeline', 'Model Evaluation', async () => {
            const evaluation = await pipeline.evaluateModels();
            return evaluation && typeof evaluation === 'object';
        });
        
        pipeline.dispose();
    }

    /**
     * Test Adaptive Learning System
     */
    async testAdaptiveLearning() {
        console.log('🎓 Testing Adaptive Learning System...');
        
        const adaptiveSystem = new AdaptiveLearningSystem({
            adaptationRate: 0.2,
            memoryWindow: 20
        });
        
        // Test 1: System initialization
        await this.runTest('adaptiveLearning', 'Initialization', async () => {
            await adaptiveSystem.initialize();
            return adaptiveSystem.isActive === true;
        });
        
        // Test 2: Gameplay outcome processing
        await this.runTest('adaptiveLearning', 'Outcome Processing', async () => {
            const outcome = {
                success: true,
                strategy: 'defensive',
                resourceEfficiency: 0.8,
                timeToComplete: 45000,
                defenseScore: 75,
                userRating: 4,
                buildingsPlaced: [
                    { type: 'foundation' },
                    { type: 'wall' },
                    { type: 'turret' }
                ],
                layoutPattern: 'defensive_perimeter'
            };
            
            await adaptiveSystem.processGameplayOutcome(outcome);
            
            return adaptiveSystem.episodeCount === 1 &&
                   adaptiveSystem.adaptationHistory.length === 1;
        });
        
        // Test 3: Strategy recommendation
        await this.runTest('adaptiveLearning', 'Strategy Recommendation', async () => {
            const context = {
                threatLevel: 'high',
                resources: 'abundant',
                gamePhase: 'mid'
            };
            
            const recommendation = adaptiveSystem.getRecommendedStrategy(context);
            
            return recommendation &&
                   recommendation.strategy &&
                   recommendation.confidence > 0 &&
                   Array.isArray(recommendation.alternatives);
        });
        
        // Test 4: Adaptation statistics
        await this.runTest('adaptiveLearning', 'Statistics', async () => {
            const stats = adaptiveSystem.getAdaptationStatistics();
            
            return stats &&
                   typeof stats.episodeCount === 'number' &&
                   typeof stats.recentPerformance === 'number' &&
                   stats.currentStrategies;
        });
        
        adaptiveSystem.dispose();
    }

    /**
     * Test ML Integration Scenarios
     */
    async testMLIntegration() {
        console.log('🔗 Testing ML Component Integration...');
        
        // Test 1: Pattern Recognition + Genetic Algorithm
        await this.runTest('integration', 'Pattern + GA Integration', async () => {
            const patternNet = new PatternRecognitionNet();
            await patternNet.initialize();
            
            const ga = new BaseLayoutGA({ populationSize: 5, generations: 3 });
            ga.initialize();
            
            // Analyze a GA-generated layout
            const bestLayout = ga.population[0];
            const baseData = this.convertGALayoutToBaseData(bestLayout);
            const analysis = await patternNet.analyzePattern(baseData);
            
            patternNet.dispose();
            
            return analysis && analysis.primaryPattern;
        });
        
        // Test 2: Q-Learning + Adaptive Learning
        await this.runTest('integration', 'QL + Adaptive Integration', async () => {
            const qAgent = new QLearningAgent();
            const adaptiveSystem = new AdaptiveLearningSystem();
            await adaptiveSystem.initialize();
            
            // Simulate learning interaction
            const state = { grid: this.createTestGrid() };
            const action = qAgent.selectAction(state);
            
            const outcome = {
                success: true,
                strategy: 'balanced',
                lastAction: 'place_foundation',
                performance: 75
            };
            
            await adaptiveSystem.processGameplayOutcome(outcome);
            
            qAgent.dispose();
            adaptiveSystem.dispose();
            
            return typeof action === 'number' && adaptiveSystem.episodeCount === 1;
        });
        
        // Test 3: Full ML Pipeline Integration
        await this.runTest('integration', 'Full Pipeline Integration', async () => {
            const pipeline = new TrainingPipeline();
            await pipeline.initialize();
            
            const adaptiveSystem = new AdaptiveLearningSystem();
            await adaptiveSystem.initialize();
            
            // Test data flow
            const trainingData = await pipeline.loadTrainingData();
            const hasData = trainingData.length > 0;
            
            const recommendation = adaptiveSystem.getRecommendedStrategy({});
            const hasRecommendation = recommendation && recommendation.strategy;
            
            pipeline.dispose();
            adaptiveSystem.dispose();
            
            return hasData && hasRecommendation;
        });
    }

    /**
     * Run performance benchmarks
     */
    async runPerformanceBenchmarks() {
        console.log('⚡ Running Performance Benchmarks...');
        
        // Memory usage benchmark
        const initialMemory = this.getMemoryUsage();
        
        // Create multiple ML components
        const components = [];
        for (let i = 0; i < 3; i++) {
            const patternNet = new PatternRecognitionNet();
            await patternNet.initialize();
            components.push(patternNet);
        }
        
        const peakMemory = this.getMemoryUsage();
        this.performanceMetrics.memoryUsage.push(peakMemory - initialMemory);
        
        // Cleanup
        components.forEach(component => component.dispose());
        
        // Performance targets validation
        const benchmarkResults = {
            patternRecognitionSpeed: this.calculateAverage(this.performanceMetrics.patternRecognitionSpeed),
            gaOptimizationTime: this.calculateAverage(this.performanceMetrics.gaOptimizationTime),
            qLearningTrainingTime: this.calculateAverage(this.performanceMetrics.qLearningTrainingTime),
            memoryUsage: this.calculateAverage(this.performanceMetrics.memoryUsage),
            accuracyScores: this.calculateAverage(this.performanceMetrics.accuracyScores)
        };
        
        console.log('📈 Performance Benchmark Results:');
        console.log(`  Pattern Recognition Speed: ${benchmarkResults.patternRecognitionSpeed.toFixed(2)}ms (target: <1000ms)`);
        console.log(`  GA Optimization Time: ${benchmarkResults.gaOptimizationTime.toFixed(2)}ms (target: <10000ms)`);
        console.log(`  Q-Learning Training Time: ${benchmarkResults.qLearningTrainingTime.toFixed(2)}ms (target: <1000ms)`);
        console.log(`  Memory Usage: ${benchmarkResults.memoryUsage.toFixed(2)}MB (target: <200MB)`);
        console.log(`  Average Accuracy: ${(benchmarkResults.accuracyScores * 100).toFixed(1)}% (target: >30%)`);
        
        return benchmarkResults;
    }

    /**
     * Helper method to run individual tests
     */
    async runTest(category, testName, testFunction) {
        try {
            const startTime = Date.now();
            const result = await testFunction();
            const duration = Date.now() - startTime;
            
            if (result) {
                this.testResults[category].passed++;
                this.testResults[category].tests.push({
                    name: testName,
                    status: 'PASSED',
                    duration: duration
                });
                console.log(`  ✅ ${testName} - PASSED (${duration}ms)`);
            } else {
                this.testResults[category].failed++;
                this.testResults[category].tests.push({
                    name: testName,
                    status: 'FAILED',
                    duration: duration,
                    error: 'Test returned false'
                });
                console.log(`  ❌ ${testName} - FAILED (${duration}ms)`);
            }
        } catch (error) {
            this.testResults[category].failed++;
            this.testResults[category].tests.push({
                name: testName,
                status: 'FAILED',
                duration: 0,
                error: error.message
            });
            console.log(`  ❌ ${testName} - FAILED: ${error.message}`);
        }
    }

    /**
     * Generate comprehensive test report
     */
    generateTestReport() {
        const totalTests = Object.values(this.testResults).reduce((sum, category) => 
            sum + category.passed + category.failed, 0);
        const totalPassed = Object.values(this.testResults).reduce((sum, category) => 
            sum + category.passed, 0);
        const totalFailed = Object.values(this.testResults).reduce((sum, category) => 
            sum + category.failed, 0);
        
        const successRate = totalTests > 0 ? (totalPassed / totalTests * 100).toFixed(1) : 0;
        const duration = Date.now() - this.startTime;
        
        const report = {
            summary: {
                totalTests,
                passed: totalPassed,
                failed: totalFailed,
                successRate: `${successRate}%`,
                duration: `${(duration / 1000).toFixed(2)}s`,
                timestamp: new Date().toISOString()
            },
            categories: this.testResults,
            performanceMetrics: {
                patternRecognitionSpeed: `${this.calculateAverage(this.performanceMetrics.patternRecognitionSpeed).toFixed(2)}ms`,
                gaOptimizationTime: `${this.calculateAverage(this.performanceMetrics.gaOptimizationTime).toFixed(2)}ms`,
                qLearningTrainingTime: `${this.calculateAverage(this.performanceMetrics.qLearningTrainingTime).toFixed(2)}ms`,
                memoryUsage: `${this.calculateAverage(this.performanceMetrics.memoryUsage).toFixed(2)}MB`,
                averageAccuracy: `${(this.calculateAverage(this.performanceMetrics.accuracyScores) * 100).toFixed(1)}%`
            },
            phase4Status: this.evaluatePhase4Status(successRate, this.performanceMetrics)
        };
        
        return report;
    }

    /**
     * Evaluate Phase 4 completion status
     */
    evaluatePhase4Status(successRate, metrics) {
        const targetsMet = {
            testSuccess: parseFloat(successRate) >= 80,
            patternSpeed: this.calculateAverage(metrics.patternRecognitionSpeed) < 1000,
            gaSpeed: this.calculateAverage(metrics.gaOptimizationTime) < 10000,
            qlSpeed: this.calculateAverage(metrics.qLearningTrainingTime) < 1000,
            memoryUsage: this.calculateAverage(metrics.memoryUsage) < 200,
            accuracy: this.calculateAverage(metrics.accuracyScores) > 0.3
        };
        
        const targetsMetCount = Object.values(targetsMet).filter(met => met).length;
        const totalTargets = Object.keys(targetsMet).length;
        
        return {
            overallStatus: targetsMetCount >= totalTargets * 0.8 ? 'COMPLETED' : 'IN_PROGRESS',
            targetsMetCount,
            totalTargets,
            targetsMet,
            completionPercentage: `${((targetsMetCount / totalTargets) * 100).toFixed(1)}%`
        };
    }

    /**
     * Helper methods for test data generation
     */
    createTestBaseData(patternType) {
        const entities = [];
        const buildingCounts = {
            'defensive_perimeter': { foundation: 10, wall: 15, turret: 3 },
            'starter_base': { foundation: 5, wall: 8, door: 2 },
            'pvp_base': { foundation: 8, wall: 12, turret: 4, trap: 2 }
        };
        
        const counts = buildingCounts[patternType] || buildingCounts['starter_base'];
        
        Object.entries(counts).forEach(([type, count]) => {
            for (let i = 0; i < count; i++) {
                entities.push({
                    prefabName: type,
                    x: (Math.random() - 0.5) * 100,
                    y: 0,
                    z: (Math.random() - 0.5) * 100,
                    rotationY: Math.floor(Math.random() * 4) * 90
                });
            }
        });
        
        return { entities };
    }

    generateSyntheticTrainingData(count) {
        const patterns = ['defensive_perimeter', 'starter_base', 'pvp_base'];
        return Array.from({ length: count }, (_, i) => {
            const pattern = patterns[i % patterns.length];
            return {
                baseData: this.createTestBaseData(pattern),
                patternType: pattern
            };
        });
    }

    createTestGrid() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    generateQLearningExperiences(count) {
        return Array.from({ length: count }, () => ({
            state: { grid: this.createTestGrid() },
            action: Math.floor(Math.random() * 10),
            reward: Math.random(),
            nextState: { grid: this.createTestGrid() },
            done: Math.random() > 0.8
        }));
    }

    convertGALayoutToBaseData(gaLayout) {
        return {
            entities: gaLayout.buildings.map(building => ({
                prefabName: building.type,
                x: building.x * 25 - 100,
                y: 0,
                z: building.z * 25 - 100,
                rotationY: building.rotation
            }))
        };
    }

    getMemoryUsage() {
        if (performance && performance.memory) {
            return performance.memory.usedJSHeapSize / 1024 / 1024; // MB
        }
        return 0;
    }

    calculateAverage(array) {
        if (array.length === 0) return 0;
        return array.reduce((sum, val) => sum + val, 0) / array.length;
    }
}

// Export for use in other modules
export default Phase4MLIntegrationTest;

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const testSuite = new Phase4MLIntegrationTest();
    testSuite.runAllTests()
        .then(report => {
            console.log('\n🎉 Phase 4 ML Integration Tests Completed!');
            console.log(`Overall Status: ${report.phase4Status.overallStatus}`);
            console.log(`Completion: ${report.phase4Status.completionPercentage}`);
            process.exit(report.phase4Status.overallStatus === 'COMPLETED' ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Test suite failed:', error);
            process.exit(1);
        });
}
