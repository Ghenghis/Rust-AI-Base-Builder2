/**
 * Phase 2 Integration Tests
 * Tests GOBT + Utility AI functionality
 */

import { describe, test, expect } from '@jest/globals';
import RustAIFramework from '../src/ai/RustAIFramework_fixed.js';
import UtilityAI from '../src/ai/utility/UtilityAI_refactored.js';

describe('Phase 2: GOBT + Utility AI', () => {
    test('Framework initializes correctly', () => {
        const framework = new RustAIFramework();
        expect(framework).toBeDefined();
        expect(framework.systems.utility).toBeDefined();
    });
    
    test('Utility AI makes decisions under 100ms', async () => {
        const ai = new UtilityAI();
        const context = {
            health: 50,
            resources: 100,
            threats: 2
        };
        
        const start = performance.now();
        const decision = ai.evaluateActions(context);
        const time = performance.now() - start;
        
        expect(time).toBeLessThan(100);
        expect(decision).toHaveProperty('action');
        expect(decision).toHaveProperty('score');
    });
    
    test('Complex decisions are simplified', () => {
        const framework = new RustAIFramework();
        const percepts = {
            world: { resources: { wood: 100, stone: 50 } },
            agent: { health: 75, position: [10, 20] }
        };
        
        return framework.makeDecision(percepts).then(decision => {
            expect(decision).toBeDefined();
            expect(decision.action).toBeTruthy();
        });
    });
});
