/**
 * Phase 2 Test Suite - GOBT + Utility AI
 * Tests all Phase 2 components
 */

import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import RustAIFramework from '../src/ai/RustAIFramework_FIXED.js';
import { RustBaseUtilityAI } from '../src/ai/utility/UtilityAI_FIXED.js';

describe('Phase 2: GOBT + Utility AI Integration', () => {
    let framework;
    let utilityAI;
    
    beforeEach(() => {
        framework = new RustAIFramework({
            debugMode: false,
            maxDecisionTime: 100
        });
        
        utilityAI = new RustBaseUtilityAI();
    });
    
    afterEach(() => {
        framework = null;
        utilityAI = null;
    });
    
    describe('Utility AI Tests', () => {
        test('should initialize with correct weights', () => {
            const weights = utilityAI.getUtilityWeights();
            
            expect(weights).toBeDefined();
            expect(weights.length).toBe(6); // 6 utility functions
            
            // Check defense utilities (40% total)
            const defenseWeights = weights.filter(w => 
                w.name === 'DefenseRating' || w.name === 'RaidCost'
            );
            const defenseTotalWeight = defenseWeights.reduce((sum, w) => sum + w.weight, 0);
            expect(defenseTotalWeight).toBeCloseTo(0.8, 1);
        });
        
        test('should evaluate options correctly', () => {
            const context = {
                baseLayout: {
                    hasHoneycomb: true,
                    hasAirlock: false,
                    wallCount: 20,
                    turretCount: 2
                },
                materials: ['stone', 'metal'],
                resources: { wood: 500, stone: 300, metal: 100 },
                gameState: {
                    nearbyPlayers: 2,
                    recentRaids: 1
                }
            };
            
            const options = [
                { name: 'option1', materials: ['stone'] },
                { name: 'option2', materials: ['metal'] },
                { name: 'option3', materials: ['twig'] }
            ];
            
            const evaluations = utilityAI.evaluate(context, options);
            
            expect(evaluations).toBeDefined();
            expect(evaluations.length).toBe(3);
            expect(evaluations[0].finalScore).toBeGreaterThanOrEqual(0);
            expect(evaluations[0].finalScore).toBeLessThanOrEqual(1);
        });
        
        test('should select best option', () => {
            const context = {
                baseLayout: { wallCount: 10 },
                materials: ['metal'],
                resources: { metal: 200 }
            };
            
            const options = [
                { name: 'weak', materials: ['twig'] },
                { name: 'strong', materials: ['armored'] },
                { name: 'medium', materials: ['stone'] }
            ];
            
            const best = utilityAI.getBestOption(context, options);
            
            expect(best).toBeDefined();
            expect(best.option).toBeDefined();
            expect(best.finalScore).toBeGreaterThan(0);
        });
        
        test('performance: should evaluate under 100ms', () => {
            const context = {
                baseLayout: {},
                materials: [],
                resources: {},
                gameState: {}
            };
            
            const options = [];
            for (let i = 0; i < 50; i++) {
                options.push({
                    name: `option_${i}`,
                    materials: ['stone'],
                    resources: { stone: i * 10 }
                });
            }
            
            const start = performance.now();
            utilityAI.evaluate(context, options);
            const elapsed = performance.now() - start;
            
            expect(elapsed).toBeLessThan(100);
        });
    });
    
    describe('RustAIFramework Tests', () => {
        test('should initialize correctly', async () => {
            const initialized = await framework.initialize();
            
            expect(framework.utilityAI).toBeDefined();
            expect(framework.pathfinder).toBeDefined();
            expect(framework.collisionDetector).toBeDefined();
            expect(framework.blackboard).toBeDefined();
            expect(framework.behaviorTree).toBeDefined();
        });
        
        test('should generate building options', async () => {
            await framework.initialize();
            
            const context = {
                mode: 'building',
                baseLayout: {},
                availableSpace: [
                    { x: 0, y: 0, z: 0, type: 'foundation', cost: { wood: 100 } },
                    { x: 1, y: 0, z: 0, type: 'wall', cost: { wood: 50 } },
                    { x: 2, y: 0, z: 0, type: 'door', cost: { wood: 75 } }
                ]
            };
            
            const options = await framework.generateDecisionOptions(context);
            
            expect(options).toBeDefined();
            expect(options.length).toBeGreaterThan(0);
            expect(options[0].type).toBe('building');
        });
        
        test('should generate defense options', async () => {
            await framework.initialize();
            
            const context = {
                mode: 'defending',
                baseLayout: {
                    hasHoneycomb: false,
                    hasAirlock: false
                },
                resources: {
                    stone: 150,
                    metal: 120
                }
            };
            
            const options = await framework.generateDecisionOptions(context);
            
            expect(options).toBeDefined();
            expect(options.length).toBeGreaterThan(0);
            
            const upgradeOptions = options.filter(o => o.action === 'upgrade_material');
            const structureOptions = options.filter(o => o.action === 'add_structure');
            
            expect(upgradeOptions.length).toBeGreaterThan(0);
            expect(structureOptions.length).toBeGreaterThan(0);
        });
        
        test('should make decisions', async () => {
            await framework.initialize();
            
            const context = {
                mode: 'building',
                baseLayout: {},
                availableSpace: [
                    { x: 0, y: 0, z: 0, type: 'foundation', cost: { wood: 100 } }
                ],
                materials: ['stone'],
                resources: { wood: 500, stone: 300 }
            };
            
            const decision = await framework.makeDecision(context);
            
            expect(decision).toBeDefined();
            expect(decision.decision).toBeDefined();
            expect(decision.decisionTime).toBeDefined();
            expect(decision.decisionTime).toBeLessThan(100);
        });
        
        test('should track performance metrics', async () => {
            await framework.initialize();
            
            const context = {
                mode: 'optimizing',
                baseLayout: {}
            };
            
            // Make multiple decisions
            for (let i = 0; i < 5; i++) {
                await framework.makeDecision(context);
            }
            
            const snapshot = framework.getPerformanceSnapshot();
            
            expect(snapshot).toBeDefined();
            expect(snapshot.averageDecisionTime).toBeGreaterThan(0);
            expect(snapshot.maxDecisionTime).toBeDefined();
            expect(snapshot.minDecisionTime).toBeDefined();
            expect(snapshot.meetsPerformanceTargets).toBeDefined();
        });
        
        test('should handle errors gracefully', async () => {
            // Don't initialize to trigger error
            
            const context = { mode: 'building' };
            
            await expect(framework.makeDecision(context)).rejects.toThrow(
                'Framework not initialized'
            );
        });
    });
    
    describe('Integration Tests', () => {
        test('full decision cycle', async () => {
            await framework.initialize();
            
            const context = {
                mode: 'defending',
                baseLayout: {
                    hasHoneycomb: false,
                    wallCount: 15,
                    turretCount: 1
                },
                materials: ['wood', 'stone'],
                resources: {
                    wood: 1000,
                    stone: 500,
                    metal: 200
                },
                gameState: {
                    nearbyPlayers: 3,
                    recentRaids: 2
                }
            };
            
            const decision = await framework.makeDecision(context);
            
            expect(decision).toBeDefined();
            expect(decision.decision).toBeDefined();
            expect(decision.utilityScores).toBeDefined();
            
            // Check utility scores structure
            const scores = decision.utilityScores;
            expect(scores.DefenseRating).toBeDefined();
            expect(scores.RaidCost).toBeDefined();
            expect(scores.ResourceEfficiency).toBeDefined();
        });
        
        test('behavior tree state tracking', async () => {
            await framework.initialize();
            
            const context = { mode: 'building', baseLayout: {} };
            
            await framework.makeDecision(context);
            
            const btState = framework.getBehaviorTreeState();
            
            expect(btState).toBeDefined();
            expect(btState.executionHistory).toBeDefined();
            expect(btState.blackboardData).toBeDefined();
        });
        
        test('utility AI state tracking', async () => {
            await framework.initialize();
            framework.enableDebugMode();
            
            const context = {
                mode: 'optimizing',
                baseLayout: {}
            };
            
            await framework.makeDecision(context);
            
            const uaiState = framework.getUtilityAIState();
            
            expect(uaiState).toBeDefined();
            expect(uaiState.evaluationHistory).toBeDefined();
            expect(uaiState.utilityWeights).toBeDefined();
            expect(uaiState.utilityWeights.length).toBe(6);
        });
    });
});

// Export for use in test runner
export default {
    name: 'Phase 2 Tests',
    description: 'Complete test suite for GOBT + Utility AI'
};
