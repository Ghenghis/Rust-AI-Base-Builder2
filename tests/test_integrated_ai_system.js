/**
 * Comprehensive Integration Test for Rust Base Builder AI System
 * Tests the complete pipeline: WebSocket Bridge -> Utility AI -> Behavior Trees -> Python Builders
 */

import { RustAIFramework } from './src/ai/RustAIFramework.js';
import { PythonBridgeReal } from './src/ai/PythonBridgeReal.js';
import { RustBaseUtilityAI } from './src/ai/utility/UtilityAI.js';
import { BuildGoalBehavior, OptimizeGoalBehavior } from './src/ai/behavior-tree/RustBehaviorNodes.js';

class IntegratedAISystemTest {
    constructor() {
        this.testResults = [];
        this.aiFramework = null;
        this.pythonBridge = null;
    }

    async runAllTests() {
        console.log('🚀 Starting Integrated AI System Tests...\n');
        
        try {
            await this.setupTestEnvironment();
            await this.testPythonBridgeConnection();
            await this.testUtilityAICalculations();
            await this.testBehaviorTreeExecution();
            await this.testEndToEndAIDecisionMaking();
            await this.testPerformanceMetrics();
            
            this.printTestSummary();
        } catch (error) {
            console.error('❌ Test suite failed:', error);
        } finally {
            await this.cleanup();
        }
    }

    async setupTestEnvironment() {
        console.log('📋 Setting up test environment...');
        
        // Initialize Python bridge
        this.pythonBridge = new PythonBridgeReal({
            host: 'localhost',
            port: 8765,
            timeout: 5000,
            maxRetries: 3
        });

        // Initialize AI framework
        this.aiFramework = new RustAIFramework({
            pythonBridge: this.pythonBridge,
            performanceTarget: 100, // 100ms decision time
            debugMode: true
        });

        // Mock Redux store for testing
        global.window = {
            store: {
                getState: () => ({
                    gameState: {
                        resources: { wood: 1000, stone: 800, metal: 500 },
                        structures: [
                            { type: 'foundation', position: { x: 0, y: 0 }, health: 100 },
                            { type: 'wall', position: { x: 1, y: 0 }, health: 80 }
                        ],
                        threats: [
                            { type: 'raid', severity: 0.7, eta: 300 }
                        ]
                    }
                })
            }
        };

        this.recordTest('Environment Setup', true, 'Test environment initialized successfully');
    }

    async testPythonBridgeConnection() {
        console.log('🔗 Testing Python Bridge Connection...');
        
        try {
            // Test connection establishment
            const connected = await this.pythonBridge.connect();
            this.recordTest('Bridge Connection', connected, connected ? 'Connected successfully' : 'Failed to connect');

            if (connected) {
                // Test basic communication
                const response = await this.pythonBridge.callBuilder('test_builder', {
                    method: 'ping',
                    data: 'test_message'
                });

                const communicationWorking = response && response.success;
                this.recordTest('Bridge Communication', communicationWorking, 
                    communicationWorking ? 'Communication successful' : 'Communication failed');
            }
        } catch (error) {
            this.recordTest('Bridge Connection', false, `Connection error: ${error.message}`);
        }
    }

    async testUtilityAICalculations() {
        console.log('🧠 Testing Utility AI Calculations...');
        
        try {
            const utilityAI = new RustBaseUtilityAI();
            const mockContext = {
                gameState: global.window.store.getState().gameState
            };

            // Test utility evaluation
            const evaluation = utilityAI.evaluate(mockContext);
            
            const hasValidScores = evaluation.totalScore >= 0 && evaluation.totalScore <= 1;
            const hasAllUtilities = evaluation.scores && 
                evaluation.scores.some(s => s.name === 'DefenseRating') &&
                evaluation.scores.some(s => s.name === 'ResourceEfficiency') &&
                evaluation.scores.some(s => s.name === 'StructuralIntegrity');

            this.recordTest('Utility Calculations', hasValidScores && hasAllUtilities, 
                `Total Score: ${evaluation.totalScore}, Utilities: ${evaluation.scores.length}`);

            // Test performance
            const startTime = performance.now();
            for (let i = 0; i < 100; i++) {
                utilityAI.evaluate(mockContext);
            }
            const avgTime = (performance.now() - startTime) / 100;
            
            this.recordTest('Utility Performance', avgTime < 10, 
                `Average calculation time: ${avgTime.toFixed(2)}ms`);

        } catch (error) {
            this.recordTest('Utility AI', false, `Utility AI error: ${error.message}`);
        }
    }

    async testBehaviorTreeExecution() {
        console.log('🌳 Testing Behavior Tree Execution...');
        
        try {
            const mockContext = {
                gameState: global.window.store.getState().gameState,
                pythonBridge: this.pythonBridge
            };

            const mockBlackboard = new Map();

            // Test BuildGoalBehavior
            const buildBehavior = new BuildGoalBehavior();
            const buildResult = await buildBehavior.execute(mockContext, mockBlackboard);
            
            this.recordTest('Build Behavior Tree', 
                ['success', 'failure', 'running'].includes(buildResult),
                `Build behavior result: ${buildResult}`);

            // Test OptimizeGoalBehavior
            const optimizeBehavior = new OptimizeGoalBehavior();
            const optimizeResult = await optimizeBehavior.execute(mockContext, mockBlackboard);
            
            this.recordTest('Optimize Behavior Tree', 
                ['success', 'failure', 'running'].includes(optimizeResult),
                `Optimize behavior result: ${optimizeResult}`);

        } catch (error) {
            this.recordTest('Behavior Trees', false, `Behavior tree error: ${error.message}`);
        }
    }

    async testEndToEndAIDecisionMaking() {
        console.log('🎯 Testing End-to-End AI Decision Making...');
        
        try {
            const mockGameState = global.window.store.getState().gameState;
            
            // Test complete AI decision cycle
            const decision = await this.aiFramework.makeDecision(mockGameState);
            
            const hasValidDecision = decision && 
                decision.action && 
                decision.confidence >= 0 && 
                decision.confidence <= 1;

            this.recordTest('AI Decision Making', hasValidDecision,
                `Decision: ${decision?.action}, Confidence: ${decision?.confidence}`);

            // Test decision execution
            if (hasValidDecision && this.pythonBridge.isConnected()) {
                const executionResult = await this.aiFramework.executeDecision(decision, mockGameState);
                
                this.recordTest('Decision Execution', executionResult.success,
                    `Execution ${executionResult.success ? 'successful' : 'failed'}: ${executionResult.message}`);
            }

        } catch (error) {
            this.recordTest('End-to-End AI', false, `E2E AI error: ${error.message}`);
        }
    }

    async testPerformanceMetrics() {
        console.log('⚡ Testing Performance Metrics...');
        
        try {
            const mockGameState = global.window.store.getState().gameState;
            const iterations = 10;
            const times = [];

            // Measure decision-making performance
            for (let i = 0; i < iterations; i++) {
                const startTime = performance.now();
                await this.aiFramework.makeDecision(mockGameState);
                times.push(performance.now() - startTime);
            }

            const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
            const maxTime = Math.max(...times);
            const minTime = Math.min(...times);

            const meetsPerformanceTarget = avgTime < 100; // 100ms target
            
            this.recordTest('Performance Metrics', meetsPerformanceTarget,
                `Avg: ${avgTime.toFixed(2)}ms, Min: ${minTime.toFixed(2)}ms, Max: ${maxTime.toFixed(2)}ms`);

        } catch (error) {
            this.recordTest('Performance', false, `Performance test error: ${error.message}`);
        }
    }

    recordTest(testName, passed, details) {
        this.testResults.push({
            name: testName,
            passed,
            details,
            timestamp: new Date().toISOString()
        });

        const status = passed ? '✅' : '❌';
        console.log(`${status} ${testName}: ${details}`);
    }

    printTestSummary() {
        console.log('\n📊 Test Summary:');
        console.log('================');
        
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(t => t.passed).length;
        const failedTests = totalTests - passedTests;
        
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests} ✅`);
        console.log(`Failed: ${failedTests} ❌`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
        
        if (failedTests > 0) {
            console.log('\n❌ Failed Tests:');
            this.testResults
                .filter(t => !t.passed)
                .forEach(t => console.log(`  - ${t.name}: ${t.details}`));
        }

        // Generate test report
        this.generateTestReport();
    }

    generateTestReport() {
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                total: this.testResults.length,
                passed: this.testResults.filter(t => t.passed).length,
                failed: this.testResults.filter(t => !t.passed).length
            },
            tests: this.testResults,
            systemInfo: {
                nodeVersion: process.version,
                platform: process.platform,
                architecture: process.arch
            }
        };

        // Save report to file
        const fs = require('fs');
        fs.writeFileSync('test_report.json', JSON.stringify(report, null, 2));
        console.log('\n📄 Test report saved to test_report.json');
    }

    async cleanup() {
        console.log('\n🧹 Cleaning up test environment...');
        
        if (this.pythonBridge) {
            await this.pythonBridge.disconnect();
        }
        
        // Clean up global mocks
        if (global.window) {
            delete global.window;
        }
        
        console.log('✅ Cleanup completed');
    }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const testSuite = new IntegratedAISystemTest();
    testSuite.runAllTests().catch(console.error);
}

export { IntegratedAISystemTest };
