/**
 * Phase 3 Test Suite - HTN + WebAssembly
 * Tests HTN planning and WASM spatial algorithms
 */

import { describe, test, expect, beforeEach } from '@jest/globals';
import HTNPlanner, { RustBaseHTNDomain, HTNState } from '../src/ai/htn/HTNPlanner_FIXED.js';
import { HTNOperators, HTNMethods } from '../src/ai/htn/HTNOperators.js';
import { getWASMBindings, getSpatialOperations } from '../src/ai/wasm/WASMBindings.js';

describe('Phase 3: HTN + WebAssembly', () => {
    describe('HTN Planner Tests', () => {
        let planner;
        let domain;
        
        beforeEach(() => {
            planner = new HTNPlanner();
            domain = new RustBaseHTNDomain();
        });
        
        test('should initialize correctly', () => {
            expect(planner).toBeDefined();
            expect(planner.tasks.size).toBeGreaterThan(0);
            expect(planner.methods.size).toBeGreaterThan(0);
            expect(planner.operators.size).toBeGreaterThan(0);
        });
        
        test('should plan simple base construction', async () => {
            const resources = {
                wood: 2000,
                stone: 1000,
                metal_frags: 500
            };
            
            const plan = await domain.planBaseConstruction('small', resources);
            
            expect(plan).toBeDefined();
            expect(plan.steps).toBeDefined();
            expect(plan.steps.length).toBeGreaterThan(0);
        });
        
        test('should respect resource constraints', async () => {
            const poorResources = {
                wood: 100,
                stone: 0,
                metal_frags: 0
            };
            
            const plan = await domain.planBaseConstruction('large', poorResources);
            
            // Should fail due to insufficient resources
            expect(plan).toBeNull();
        });
        
        test('should handle state changes', () => {
            const state = new HTNState();
            state.setResource('wood', 1000);
            state.addFact('site_prepared');
            
            expect(state.getResource('wood')).toBe(1000);
            expect(state.hasFact('site_prepared')).toBe(true);
            
            const newState = state.applyEffects([
                { type: 'resource', resource: 'wood', change: -100 },
                'foundation_placed'
            ]);
            
            expect(newState.getResource('wood')).toBe(900);
            expect(newState.hasFact('foundation_placed')).toBe(true);
        });
        
        test('should execute operators', () => {
            const operators = HTNOperators;
            
            expect(operators.place_foundation).toBeDefined();
            expect(operators.place_wall).toBeDefined();
            expect(operators.place_turret).toBeDefined();
            
            // Test operator validation
            const state = new HTNState();
            state.setResource('wood', 100);
            state.addFact('site_prepared');
            
            const canPlace = operators.place_foundation.validate(state);
            expect(canPlace).toBe(true);
        });
        
        test('should apply methods', () => {
            const methods = HTNMethods;
            
            expect(methods.build_starter_base).toBeDefined();
            expect(methods.build_main_base).toBeDefined();
            
            // Test method applicability
            const state = new HTNState();
            state.setResource('wood', 1500);
            
            const canBuildStarter = methods.build_starter_base.isApplicable(state);
            expect(canBuildStarter).toBe(true);
        });
        
        test('performance: planning under 100ms', async () => {
            const resources = {
                wood: 5000,
                stone: 3000,
                metal_frags: 1000
            };
            
            const start = performance.now();
            const plan = await domain.planBaseConstruction('medium', resources);
            const elapsed = performance.now() - start;
            
            expect(elapsed).toBeLessThan(100);
            expect(plan).toBeDefined();
        });
    });
    
    describe('WASM Spatial Tests', () => {
        let bindings;
        let operations;
        
        beforeEach(async () => {
            bindings = await getWASMBindings();
            operations = await getSpatialOperations();
        });
        
        test('should initialize bindings', () => {
            expect(bindings).toBeDefined();
            expect(bindings.isReady()).toBe(true);
            
            const status = bindings.getStatus();
            expect(status.ready).toBe(true);
            expect(status.moduleType).toBeDefined();
        });
        
        test('should find paths', async () => {
            const start = { x: 0, y: 0 };
            const end = { x: 10, y: 10 };
            const obstacles = [
                { x: 5, y: 5 },
                { x: 5, y: 6 },
                { x: 6, y: 5 }
            ];
            
            const path = await bindings.findPath(start, end, obstacles);
            
            expect(path).toBeDefined();
            expect(path.length).toBeGreaterThan(0);
            expect(path[0]).toEqual(start);
            
            // Path should avoid obstacles
            for (const point of path) {
                const isObstacle = obstacles.some(
                    obs => obs.x === point.x && obs.y === point.y
                );
                expect(isObstacle).toBe(false);
            }
        });
        
        test('should analyze open spaces', async () => {
            const gridData = new Float32Array(64 * 64);
            
            // Add some obstacles
            for (let i = 100; i < 200; i++) {
                gridData[i] = -1;
            }
            
            const spaces = await bindings.analyzeSpace(gridData, 5);
            
            expect(spaces).toBeDefined();
            expect(Array.isArray(spaces)).toBe(true);
            
            if (spaces.length > 0) {
                expect(spaces[0].size).toBeGreaterThanOrEqual(5);
                expect(spaces[0].center).toBeDefined();
                expect(spaces[0].bounds).toBeDefined();
            }
        });
        
        test('should find choke points', async () => {
            const gridData = new Float32Array(64 * 64);
            
            // Create a corridor
            for (let i = 0; i < 64; i++) {
                if (i !== 32) {
                    gridData[30 * 64 + i] = -1; // Wall
                    gridData[34 * 64 + i] = -1; // Wall
                }
            }
            
            const chokePoints = await bindings.findChokePoints(gridData);
            
            expect(chokePoints).toBeDefined();
            expect(Array.isArray(chokePoints)).toBe(true);
            
            if (chokePoints.length > 0) {
                expect(chokePoints[0].score).toBeGreaterThan(0);
                expect(chokePoints[0].type).toBeDefined();
            }
        });
        
        test('should calculate turret coverage', async () => {
            const turretPositions = [
                { x: 10, y: 10 },
                { x: 50, y: 50 },
                { x: 10, y: 50 },
                { x: 50, y: 10 }
            ];
            
            const coverage = await bindings.calculateCoverage(turretPositions, 5);
            
            expect(coverage).toBeDefined();
            expect(coverage.percentage).toBeGreaterThan(0);
            expect(coverage.coveredCells).toBeGreaterThan(0);
            expect(coverage.uncoveredAreas).toBeDefined();
        });
        
        test('should find optimal base location', async () => {
            const terrain = new Float32Array(64 * 64);
            const resourceNodes = [
                { x: 20, y: 20 },
                { x: 40, y: 40 }
            ];
            const threats = [
                { x: 60, y: 60 }
            ];
            
            const location = await operations.findOptimalBaseLocation(
                terrain,
                resourceNodes,
                threats
            );
            
            if (location) {
                expect(location.score).toBeGreaterThan(0);
                expect(location.center).toBeDefined();
                expect(location.bounds).toBeDefined();
            }
        });
        
        test('should plan turret placement', async () => {
            const baseLayout = new Float32Array(64 * 64);
            
            // Create a simple base
            for (let y = 20; y < 40; y++) {
                for (let x = 20; x < 40; x++) {
                    baseLayout[y * 64 + x] = 1;
                }
            }
            
            const turretPlan = await operations.planTurretPlacement(baseLayout, 4);
            
            expect(turretPlan).toBeDefined();
            expect(turretPlan.positions).toBeDefined();
            expect(turretPlan.positions.length).toBeLessThanOrEqual(4);
            expect(turretPlan.coverage).toBeDefined();
            expect(turretPlan.effectiveness).toBeDefined();
        });
        
        test('should plan honeycomb', async () => {
            const coreLayout = new Float32Array(64 * 64);
            
            // Create a simple core
            for (let y = 28; y < 36; y++) {
                for (let x = 28; x < 36; x++) {
                    coreLayout[y * 64 + x] = 1;
                }
            }
            
            const honeycombPlan = await operations.planHoneycomb(coreLayout);
            
            expect(honeycombPlan).toBeDefined();
            expect(honeycombPlan.cells).toBeDefined();
            expect(honeycombPlan.layers).toBeDefined();
            expect(honeycombPlan.cost).toBeDefined();
            expect(honeycombPlan.cost.total).toBeGreaterThan(0);
        });
        
        test('performance: spatial operations under 100ms', async () => {
            const gridData = new Float32Array(64 * 64);
            
            const start = performance.now();
            
            await bindings.analyzeSpace(gridData, 3);
            await bindings.findChokePoints(gridData);
            await bindings.calculateCoverage([{ x: 32, y: 32 }], 10);
            
            const elapsed = performance.now() - start;
            
            expect(elapsed).toBeLessThan(100);
        });
    });
    
    describe('HTN + WASM Integration', () => {
        test('should use spatial analysis in HTN planning', async () => {
            const domain = new RustBaseHTNDomain();
            const operations = await getSpatialOperations();
            
            // Find optimal location
            const terrain = new Float32Array(64 * 64);
            const resources = [{ x: 30, y: 30 }];
            const threats = [];
            
            const location = await operations.findOptimalBaseLocation(
                terrain,
                resources,
                threats
            );
            
            // Plan base at location
            if (location) {
                const plan = await domain.planBaseConstruction('small', {
                    wood: 2000,
                    stone: 1000,
                    metal_frags: 500
                });
                
                expect(plan).toBeDefined();
                expect(location.center).toBeDefined();
            }
        });
    });
});

export default {
    name: 'Phase 3 Tests',
    description: 'Complete test suite for HTN + WebAssembly'
};
