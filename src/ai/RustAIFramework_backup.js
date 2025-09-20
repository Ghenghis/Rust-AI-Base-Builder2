// TODO: Refactor complex methods marked by CodeScene
/**
 * Integrated GOBT + Utility AI Framework for Rust Base Building
 * Bridges JavaScript AI system with existing Python builders
 */

import { BehaviorTree, SequenceNode, SelectorNode, Blackboard } from './behavior-tree/BehaviorTreeCore.js';
import { BuildGoalBehavior, DefendGoalBehavior, OptimizeGoalBehavior } from './behavior-tree/RustBehaviorNodes.js';
import { RustBaseUtilityAI } from './utility/UtilityAI.js';
import { AStar, CollisionDetector, Vector3 } from './utility/SpatialAlgorithms.js';
import { PythonBridgeReal } from './PythonBridgeReal.js';

export class RustAIFramework {
    constructor(config = {}) {
        this.config = {
            tickRate: 60,
            maxDecisionTime: 100, // milliseconds
            debugMode: false,
            ...config
        };
        
        // Core AI components
        this.utilityAI = new RustBaseUtilityAI();
        this.pathfinder = new AStar();
        this.collisionDetector = new CollisionDetector();
        this.blackboard = new Blackboard();
        
        // Performance monitoring
        this.performanceMetrics = {
            decisionTimes: [],
            frameRate: 0,
            lastFrameTime: 0
        };
        
        // Real Python bridge for existing builders
        this.pythonBridge = new PythonBridgeReal(config.pythonBridge);
        this.isInitialized = false;
        
        // Set up connection monitoring
        this.pythonBridge.onConnectionChanged((connected) => {
            console.log(`Python bridge connection status: ${connected ? 'connected' : 'disconnected'}`);
            this.isInitialized = connected;
        });
        
        this.initializeBehaviorTree();
    }

    initializeBehaviorTree() {
        // Main AI behavior tree structure
        const mainBehavior = new SelectorNode('RustAI_Main')
            .addChild(new BuildGoalBehavior())
            .addChild(new DefendGoalBehavior())
            .addChild(new OptimizeGoalBehavior());

        this.behaviorTree = new BehaviorTree(mainBehavior);
        
        if (this.config.debugMode) {
            this.behaviorTree.enableDebug();
            this.utilityAI.enableDebug();
        }
    }

    async initialize(pythonBridgeConfig = {}) {
        try {
            // Initialize real Python bridge connection
            await this.pythonBridge.connect();
            
            // Set up blackboard with initial context
            this.blackboard.set('framework', this);
            this.blackboard.set('utilityAI', this.utilityAI);
            this.blackboard.set('pathfinder', this.pathfinder);
            this.blackboard.set('collisionDetector', this.collisionDetector);
            
            this.isInitialized = true;
            console.log('Rust AI Framework initialized successfully');
            
            return true;
        } catch (error) {
            console.error('Failed to initialize Rust AI Framework:', error);
            return false;
        }
    }

    // TODO: Consider extracting helper methods to reduce complexity
    // TODO: Consider extracting helper methods to reduce complexity
    async makeDecision(context) {
        if (!this.isInitialized) {
            throw new Error('Framework not initialized. Call initialize() first.');
        }

        const startTime = performance.now();
        
        try {
            // Update blackboard with current context
            Object.entries(context).forEach(([key, value]) => {
                this.blackboard.set(key, value);
            });
            
            // Run utility AI evaluation for decision options
            const decisionOptions = await this.generateDecisionOptions(context);
            const utilityEvaluation = this.utilityAI.evaluate(context, decisionOptions);
            
            // Store best options in blackboard for behavior tree
            this.blackboard.set('decisionOptions', utilityEvaluation);
            this.blackboard.set('bestDecision', utilityEvaluation[0]);
            
            // Execute behavior tree tick
            const behaviorResult = await this.behaviorTree.tick(context);
            
            const decisionTime = performance.now() - startTime;
            this.updatePerformanceMetrics(decisionTime);
            
            // Validate performance targets
            if (decisionTime > this.config.maxDecisionTime) {
                console.warn(`Decision time exceeded target: ${decisionTime.toFixed(2)}ms > ${this.config.maxDecisionTime}ms`);
            }
            
            return {
                decision: this.blackboard.get('bestDecision'),
                behaviorResult,
                decisionTime,
                utilityScores: utilityEvaluation[0]?.utilityScores,
                performanceMetrics: this.getPerformanceSnapshot()
            };
            
        } catch (error) {
            console.error('Decision making failed:', error);
            return {
                decision: null,
                behaviorResult: 'failure',
                decisionTime: performance.now() - startTime,
                error: error.message
            };
        }
    }

    async generateDecisionOptions(context) {
        const options = [];
        
        // Generate building placement options
        if (context.mode === 'building') {
            const buildingOptions = await this.generateBuildingOptions(context);
            options.push(...buildingOptions);
        }
        
        // Generate defense upgrade options
        if (context.mode === 'defending') {
            const defenseOptions = await this.generateDefenseOptions(context);
            options.push(...defenseOptions);
        }
        
        // Generate optimization options
        if (context.mode === 'optimizing') {
            const optimizationOptions = await this.generateOptimizationOptions(context);
            options.push(...optimizationOptions);
        }
        
        return options;
    }

    async generateBuildingOptions(context) {
        const options = [];
        const { baseLayout, availableSpace } = context;
        
        // Use pathfinding to find optimal placement positions
        if (availableSpace && availableSpace.length > 0) {
            for (const space of availableSpace.slice(0, 10)) { // Limit to top 10 for performance
                const position = new Vector3(space.x, space.y, space.z);
                
                // Check collision
                const collision = this.collisionDetector.checkCollision(position);
                if (!collision.collision) {
                    options.push({
                        name: `build_${space.type}_${space.x}_${space.z}`,
                        type: 'building',
                        position,
                        buildingType: space.type,
                        resourceCost: space.cost || {},
                        baseLayout: { ...baseLayout, newStructure: space }
                    });
                }
            }
        }
        
        return options;
    }

    async generateDefenseOptions(context) {
        const options = [];
        const { baseLayout, resources } = context;
        
        // Material upgrade options
        const materials = ['stone', 'metal', 'armored'];
        for (const material of materials) {
            if (resources[material] >= 100) {
                options.push({
                    name: `upgrade_to_${material}`,
                    type: 'defense',
                    action: 'upgrade_material',
                    targetMaterial: material,
                    resourceCost: { [material]: 100 },
                    baseLayout: { ...baseLayout, materials: [material] }
                });
            }
        }
        
        // Defensive structure options
        const defensiveStructures = ['honeycomb', 'airlock', 'shooting_floor'];
        for (const structure of defensiveStructures) {
            if (!baseLayout[`has${structure.charAt(0).toUpperCase() + structure.slice(1)}`]) {
                options.push({
                    name: `add_${structure}`,
                    type: 'defense',
                    action: 'add_structure',
                    structure,
                    resourceCost: { wood: 50, stone: 25 },
                    baseLayout: { ...baseLayout, [`has${structure.charAt(0).toUpperCase() + structure.slice(1)}`]: true }
                });
            }
        }
        
        return options;
    }

    async generateOptimizationOptions(context) {
        const options = [];
        const { baseLayout } = context;
        
        // Layout optimization options
        options.push({
            name: 'optimize_symmetry',
            type: 'optimization',
            action: 'improve_symmetry',
            baseLayout: { ...baseLayout, isSymmetric: true }
        });
        
        options.push({
            name: 'optimize_connectivity',
            type: 'optimization',
            action: 'improve_connectivity',
            baseLayout: { ...baseLayout, isFullyConnected: true }
        });
        
        return options;
    }

    updatePerformanceMetrics(decisionTime) {
        this.performanceMetrics.decisionTimes.push(decisionTime);
        
        // Keep only last 100 measurements
        if (this.performanceMetrics.decisionTimes.length > 100) {
            this.performanceMetrics.decisionTimes.shift();
        }
        
        // Calculate frame rate
        const now = performance.now();
        if (this.performanceMetrics.lastFrameTime > 0) {
            const frameDelta = now - this.performanceMetrics.lastFrameTime;
            this.performanceMetrics.frameRate = 1000 / frameDelta;
        }
        this.performanceMetrics.lastFrameTime = now;
    }

    getPerformanceSnapshot() {
        const decisionTimes = this.performanceMetrics.decisionTimes;
        
        return {
            averageDecisionTime: decisionTimes.length > 0 ? 
                decisionTimes.reduce((a, b) => a + b, 0) / decisionTimes.length : 0,
            maxDecisionTime: decisionTimes.length > 0 ? Math.max(...decisionTimes) : 0,
            minDecisionTime: decisionTimes.length > 0 ? Math.min(...decisionTimes) : 0,
            frameRate: this.performanceMetrics.frameRate,
            meetsPerformanceTargets: {
                decisionTime: decisionTimes.every(t => t < this.config.maxDecisionTime),
                frameRate: this.performanceMetrics.frameRate >= 60
            }
        };
    }

    async executePythonBuilder(builderName, params) {
        if (!this.pythonBridge) {
            throw new Error('Python bridge not initialized');
        }
        
        return await this.pythonBridge.callBuilder(builderName, params);
    }

    getBehaviorTreeState() {
        return {
            executionHistory: this.behaviorTree.getExecutionHistory(),
            blackboardData: this.behaviorTree.getBlackboardData()
        };
    }

    getUtilityAIState() {
        return {
            evaluationHistory: this.utilityAI.getEvaluationHistory(),
            utilityWeights: this.utilityAI.getUtilityWeights()
        };
    }

    enableDebugMode() {
        this.config.debugMode = true;
        this.behaviorTree.enableDebug();
        this.utilityAI.enableDebug();
    }

    disableDebugMode() {
        this.config.debugMode = false;
        this.behaviorTree.disableDebug();
        this.utilityAI.disableDebug();
    }
}

// Legacy Python Bridge - DEPRECATED - Use PythonBridgeReal instead
// This class is kept for compatibility but should not be used in production

export default RustAIFramework;
