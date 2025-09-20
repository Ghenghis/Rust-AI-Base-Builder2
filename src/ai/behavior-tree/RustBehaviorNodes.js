/**
 * Goal-Oriented Behavior Nodes for Rust Base Building
 * Implements Build, Defend, Optimize behavior patterns
 */

import { ActionNode, ConditionNode, SequenceNode, SelectorNode } from './BehaviorTreeCore.js';
import { RustBaseUtilityAI } from '../utility/UtilityAI.js';

// Base class for build actions to reduce duplication
class BaseBuildAction extends ActionNode {
    constructor(name, buildFunction) {
        super(name, async (context, blackboard) => {
            try {
                const result = await buildFunction(context);
                if (result.success) {
                    blackboard.set('lastBuildAction', result.actionType);
                    blackboard.set('buildProgress', blackboard.get('buildProgress', 0) + result.progress);
                    return true;
                }
                return false;
            } catch (error) {
                console.error(`${name} failed:`, error);
                return false;
            }
        });
    }
}

// Goal-Oriented Action Nodes
export class BuildFoundationAction extends BaseBuildAction {
    constructor() {
        super('BuildFoundation', async (context) => {
            const { baseBuilder, position } = context;
            if (!baseBuilder || !position) return { success: false };
            
            await baseBuilder.placeFoundation(position);
            return { success: true, actionType: 'foundation', progress: 1 };
        });
    }
}

export class BuildWallsAction extends BaseBuildAction {
    constructor() {
        super('BuildWalls', async (context) => {
            const { baseBuilder, wallPositions } = context;
            if (!baseBuilder || !wallPositions) return { success: false };
            
            for (const pos of wallPositions) {
                await baseBuilder.placeWall(pos);
            }
            return { success: true, actionType: 'walls', progress: wallPositions.length };
        });
    }
}

export class OptimizePlacementAction extends ActionNode {
    constructor() {
        super('OptimizePlacement', async (context, blackboard) => {
            const utilityAI = new RustBaseUtilityAI();
            const { placementOptions } = context;
            
            if (!placementOptions || placementOptions.length === 0) return false;
            
            const bestOption = utilityAI.getBestOption(context, placementOptions);
            if (bestOption) {
                blackboard.set('optimizedPlacement', bestOption.option);
                blackboard.set('placementScore', bestOption.finalScore);
                return true;
            }
            
            return false;
        });
    }
}

// Condition Nodes
export class HasResourcesCondition extends ConditionNode {
    constructor(requiredResources) {
        super('HasResources', (context, blackboard) => {
            const { resources } = context;
            if (!resources || !requiredResources) return false;
            
            return Object.entries(requiredResources).every(([resource, amount]) => 
                (resources[resource] || 0) >= amount
            );
        });
        this.requiredResources = requiredResources;
    }
}

export class DefenseThresholdCondition extends ConditionNode {
    constructor(minDefenseScore = 0.6) {
        super('DefenseThreshold', (context, blackboard) => {
            const currentDefense = blackboard.get('defenseScore', 0);
            return currentDefense >= minDefenseScore;
        });
        this.minDefenseScore = minDefenseScore;
    }
}

// Composite Goal Behaviors
export class BuildGoalBehavior extends SequenceNode {
    constructor() {
        super('BuildGoal');
        
        this.addChild(new HasResourcesCondition({ wood: 100, stone: 50 }))
            .addChild(new OptimizePlacementAction())
            .addChild(new BuildFoundationAction())
            .addChild(new BuildWallsAction());
    }
}

export class DefendGoalBehavior extends SelectorNode {
    constructor() {
        super('DefendGoal');
        
        // Try upgrade materials first, then add defensive structures
        const upgradeSequence = new SequenceNode('UpgradeDefenses')
            .addChild(new HasResourcesCondition({ metal: 200 }))
            .addChild(new ActionNode('UpgradeMaterials', async (context) => {
                const { baseBuilder } = context;
                return await baseBuilder.upgradeMaterials('metal');
            }));
            
        const addDefensesSequence = new SequenceNode('AddDefenses')
            .addChild(new ActionNode('AddHoneycomb', async (context) => {
                const { baseBuilder } = context;
                return await baseBuilder.addHoneycombLayer();
            }));
        
        this.addChild(upgradeSequence).addChild(addDefensesSequence);
    }
}

export class OptimizeGoalBehavior extends SequenceNode {
    constructor() {
        super('OptimizeGoal');
        
        this.addChild(new ActionNode('AnalyzeEfficiency', async (context, blackboard) => {
            return await this.analyzeCurrentEfficiency(context, blackboard);
        }))
        .addChild(new ActionNode('OptimizeLayout', async (context, blackboard) => {
            return await this.optimizeBaseLayout(context, blackboard);
        }))
        .addChild(new ActionNode('ExecuteOptimization', async (context, blackboard) => {
            return await this.executeOptimizations(context, blackboard);
        }));
    }
    
    async analyzeCurrentEfficiency(context, blackboard) {
        try {
            const utilityAI = new RustBaseUtilityAI();
            const evaluation = utilityAI.evaluate(context);
            
            blackboard.set('efficiencyScore', evaluation.totalScore);
            blackboard.set('utilityBreakdown', evaluation.scores);
            blackboard.set('optimizationNeeded', evaluation.totalScore < 0.7);
            
            return 'success';
        } catch (error) {
            console.error('Efficiency analysis failed:', error);
            return 'failure';
        }
    }
    
    async optimizeBaseLayout(context, blackboard) {
        const optimizationNeeded = blackboard.get('optimizationNeeded', false);
        if (!optimizationNeeded) {
            return 'success'; // No optimization needed
        }
        
        try {
            const utilityBreakdown = blackboard.get('utilityBreakdown', []);
            const optimizations = this.identifyOptimizations(utilityBreakdown);
            
            blackboard.set('plannedOptimizations', optimizations);
            return optimizations.length > 0 ? 'success' : 'failure';
        } catch (error) {
            console.error('Layout optimization failed:', error);
            return 'failure';
        }
    }
    
    async executeOptimizations(context, blackboard) {
        const optimizations = blackboard.get('plannedOptimizations', []);
        if (optimizations.length === 0) {
            return 'success';
        }
        
        try {
            // Execute optimizations via Python bridge
            const pythonBridge = context.pythonBridge;
            if (!pythonBridge) {
                throw new Error('Python bridge not available');
            }
            
            for (const optimization of optimizations) {
                const result = await pythonBridge.callBuilder('smart_rust_builder', {
                    method: 'optimize_structure',
                    optimization_type: optimization.type,
                    parameters: optimization.params
                });
                
                if (!result.success) {
                    console.warn(`Optimization ${optimization.type} failed:`, result.error);
                }
            }
            
            return 'success';
        } catch (error) {
            console.error('Optimization execution failed:', error);
            return 'failure';
        }
    }
    
    identifyOptimizations(utilityBreakdown) {
        const optimizations = [];
        
        for (const utility of utilityBreakdown) {
            if (utility.score < 0.5) {
                switch (utility.name) {
                    case 'DefenseRating':
                        optimizations.push({
                            type: 'improve_defense',
                            params: { priority: 'high', focus: 'walls_and_turrets' }
                        });
                        break;
                    case 'ResourceEfficiency':
                        optimizations.push({
                            type: 'optimize_storage',
                            params: { priority: 'medium', focus: 'capacity_and_access' }
                        });
                        break;
                    case 'StructuralIntegrity':
                        optimizations.push({
                            type: 'strengthen_structure',
                            params: { priority: 'high', focus: 'foundation_and_connectivity' }
                        });
                        break;
                }
            }
        }
        
        return optimizations;
    }
    
    async suggestOptimizations(context, blackboard) {
        const efficiencyScore = blackboard.get('efficiencyScore', 0);
        
        // If efficiency is low, suggest optimizations
        if (efficiencyScore < 0.7) {
            const optimizations = [];
            const breakdown = blackboard.get('utilityBreakdown', {});
            
            if (breakdown.DefenseRating?.rawScore < 0.6) {
                optimizations.push('upgrade_materials');
            }
            if (breakdown.StructuralIntegrity?.rawScore < 0.7) {
                optimizations.push('add_supports');
            }
            
            blackboard.set('suggestedOptimizations', optimizations);
            return optimizations.length > 0;
        }
        
        return true;
    }
}

export default {
    BuildFoundationAction,
    BuildWallsAction,
    OptimizePlacementAction,
    HasResourcesCondition,
    DefenseThresholdCondition,
    BuildGoalBehavior,
    DefendGoalBehavior,
    OptimizeGoalBehavior
};
