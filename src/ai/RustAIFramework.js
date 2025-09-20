/**
 * FIXED Integrated GOBT + Utility AI Framework for Rust Base Building
 * Bridges JavaScript AI system with existing Python builders
 * 
 * Fixed bumpy road issues - reduced complexity and improved structure
 */

import { BehaviorTree, SequenceNode, SelectorNode, Blackboard } from './behavior-tree/BehaviorTreeCore.js';
import { BuildGoalBehavior, DefendGoalBehavior, OptimizeGoalBehavior } from './behavior-tree/RustBehaviorNodes.js';
import { RustBaseUtilityAI } from './utility/UtilityAI_FIXED.js';
import { AStar, CollisionDetector, Vector3 } from './utility/SpatialAlgorithms.js';
import { PythonBridgeReal } from './PythonBridgeReal.js';

export class RustAIFramework {
    constructor(config = {}) {
        this.config = this.initializeConfig(config);
        this.initializeComponents();
        this.initializePerformanceTracking();
        this.setupPythonBridge(config);
        this.initializeBehaviorTree();
    }
    
    initializeConfig(config) {
        return {
            tickRate: 60,
            maxDecisionTime: 100, // milliseconds
            debugMode: false,
            ...config
        };
    }
    
    initializeComponents() {
        this.utilityAI = new RustBaseUtilityAI();
        this.pathfinder = new AStar();
        this.collisionDetector = new CollisionDetector();
        this.blackboard = new Blackboard();
    }
    
    initializePerformanceTracking() {
        this.performanceMetrics = {
            decisionTimes: [],
            frameRate: 0,
            lastFrameTime: 0
        };
    }
    
    setupPythonBridge(config) {
        this.pythonBridge = new PythonBridgeReal(config.pythonBridge);
        this.isInitialized = false;
        
        this.pythonBridge.onConnectionChanged((connected) => {
            console.log(`Python bridge: ${connected ? 'connected' : 'disconnected'}`);
            this.isInitialized = connected;
        });
    }

    initializeBehaviorTree() {
        const mainBehavior = this.createMainBehavior();
        this.behaviorTree = new BehaviorTree(mainBehavior);
        
        if (this.config.debugMode) {
            this.enableDebugMode();
        }
    }
    
    createMainBehavior() {
        return new SelectorNode('RustAI_Main')
            .addChild(new BuildGoalBehavior())
            .addChild(new DefendGoalBehavior())
            .addChild(new OptimizeGoalBehavior());
    }

    async initialize(pythonBridgeConfig = {}) {
        try {
            await this.pythonBridge.connect();
            this.setupBlackboard();
            this.isInitialized = true;
            console.log('Rust AI Framework initialized successfully');
            return true;
        } catch (error) {
            console.error('Failed to initialize Rust AI Framework:', error);
            return false;
        }
    }
    
    setupBlackboard() {
        this.blackboard.set('framework', this);
        this.blackboard.set('utilityAI', this.utilityAI);
        this.blackboard.set('pathfinder', this.pathfinder);
        this.blackboard.set('collisionDetector', this.collisionDetector);
    }

    // Simplified makeDecision method - complexity reduced
    async makeDecision(context) {
        this.validateInitialization();
        
        const startTime = performance.now();
        
        try {
            this.updateBlackboard(context);
            const decisionOptions = await this.generateDecisionOptions(context);
            const evaluation = await this.evaluateOptions(context, decisionOptions);
            const result = await this.executeBehavior(context);
            
            return this.buildDecisionResult(evaluation, result, startTime);
        } catch (error) {
            return this.buildErrorResult(error, startTime);
        }
    }
    
    validateInitialization() {
        if (!this.isInitialized) {
            throw new Error('Framework not initialized. Call initialize() first.');
        }
    }
    
    updateBlackboard(context) {
        Object.entries(context).forEach(([key, value]) => {
            this.blackboard.set(key, value);
        });
    }
    
    async evaluateOptions(context, options) {
        const evaluation = this.utilityAI.evaluate(context, options);
        this.blackboard.set('decisionOptions', evaluation);
        this.blackboard.set('bestDecision', evaluation[0]);
        return evaluation;
    }
    
    async executeBehavior(context) {
        return await this.behaviorTree.tick(context);
    }
    
    buildDecisionResult(evaluation, behaviorResult, startTime) {
        const decisionTime = performance.now() - startTime;
        this.updatePerformanceMetrics(decisionTime);
        this.checkPerformanceTarget(decisionTime);
        
        return {
            decision: this.blackboard.get('bestDecision'),
            behaviorResult,
            decisionTime,
            utilityScores: evaluation[0]?.utilityScores,
            performanceMetrics: this.getPerformanceSnapshot()
        };
    }
    
    buildErrorResult(error, startTime) {
        console.error('Decision making failed:', error);
        return {
            decision: null,
            behaviorResult: 'failure',
            decisionTime: performance.now() - startTime,
            error: error.message
        };
    }
    
    checkPerformanceTarget(decisionTime) {
        if (decisionTime > this.config.maxDecisionTime) {
            console.warn(`Decision time exceeded: ${decisionTime.toFixed(2)}ms`);
        }
    }

    async generateDecisionOptions(context) {
        const generators = {
            building: () => this.generateBuildingOptions(context),
            defending: () => this.generateDefenseOptions(context),
            optimizing: () => this.generateOptimizationOptions(context)
        };
        
        const generator = generators[context.mode];
        return generator ? await generator() : [];
    }

    async generateBuildingOptions(context) {
        const { baseLayout, availableSpace } = context;
        
        if (!availableSpace || availableSpace.length === 0) {
            return [];
        }
        
        const spaces = availableSpace.slice(0, 10);
        const options = [];
        
        for (const space of spaces) {
            const option = this.createBuildingOption(space, baseLayout);
            if (option) {
                options.push(option);
            }
        }
        
        return options;
    }
    
    createBuildingOption(space, baseLayout) {
        const position = new Vector3(space.x, space.y, space.z);
        const collision = this.collisionDetector.checkCollision(position);
        
        if (collision.collision) {
            return null;
        }
        
        return {
            name: `build_${space.type}_${space.x}_${space.z}`,
            type: 'building',
            position,
            buildingType: space.type,
            resourceCost: space.cost || {},
            baseLayout: { ...baseLayout, newStructure: space }
        };
    }

    async generateDefenseOptions(context) {
        const options = [];
        
        const materialOptions = this.generateMaterialUpgrades(context);
        const structureOptions = this.generateDefenseStructures(context);
        
        options.push(...materialOptions);
        options.push(...structureOptions);
        
        return options;
    }
    
    generateMaterialUpgrades(context) {
        const { baseLayout, resources } = context;
        const options = [];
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
        
        return options;
    }
    
    generateDefenseStructures(context) {
        const { baseLayout } = context;
        const options = [];
        const structures = ['honeycomb', 'airlock', 'shooting_floor'];
        
        for (const structure of structures) {
            if (!this.hasStructure(baseLayout, structure)) {
                options.push(this.createDefenseStructureOption(structure, baseLayout));
            }
        }
        
        return options;
    }
    
    hasStructure(baseLayout, structure) {
        const key = `has${structure.charAt(0).toUpperCase() + structure.slice(1)}`;
        return baseLayout[key];
    }
    
    createDefenseStructureOption(structure, baseLayout) {
        const key = `has${structure.charAt(0).toUpperCase() + structure.slice(1)}`;
        
        return {
            name: `add_${structure}`,
            type: 'defense',
            action: 'add_structure',
            structure,
            resourceCost: { wood: 50, stone: 25 },
            baseLayout: { ...baseLayout, [key]: true }
        };
    }

    async generateOptimizationOptions(context) {
        const { baseLayout } = context;
        
        return [
            this.createSymmetryOption(baseLayout),
            this.createConnectivityOption(baseLayout)
        ];
    }
    
    createSymmetryOption(baseLayout) {
        return {
            name: 'optimize_symmetry',
            type: 'optimization',
            action: 'improve_symmetry',
            baseLayout: { ...baseLayout, isSymmetric: true }
        };
    }
    
    createConnectivityOption(baseLayout) {
        return {
            name: 'optimize_connectivity',
            type: 'optimization',
            action: 'improve_connectivity',
            baseLayout: { ...baseLayout, isFullyConnected: true }
        };
    }

    updatePerformanceMetrics(decisionTime) {
        this.addDecisionTime(decisionTime);
        this.updateFrameRate();
    }
    
    addDecisionTime(decisionTime) {
        this.performanceMetrics.decisionTimes.push(decisionTime);
        
        if (this.performanceMetrics.decisionTimes.length > 100) {
            this.performanceMetrics.decisionTimes.shift();
        }
    }
    
    updateFrameRate() {
        const now = performance.now();
        const lastTime = this.performanceMetrics.lastFrameTime;
        
        if (lastTime > 0) {
            const delta = now - lastTime;
            this.performanceMetrics.frameRate = 1000 / delta;
        }
        
        this.performanceMetrics.lastFrameTime = now;
    }

    getPerformanceSnapshot() {
        const times = this.performanceMetrics.decisionTimes;
        
        if (times.length === 0) {
            return this.getEmptySnapshot();
        }
        
        return {
            averageDecisionTime: this.calculateAverage(times),
            maxDecisionTime: Math.max(...times),
            minDecisionTime: Math.min(...times),
            frameRate: this.performanceMetrics.frameRate,
            meetsPerformanceTargets: this.checkPerformanceTargets(times)
        };
    }
    
    getEmptySnapshot() {
        return {
            averageDecisionTime: 0,
            maxDecisionTime: 0,
            minDecisionTime: 0,
            frameRate: this.performanceMetrics.frameRate,
            meetsPerformanceTargets: {
                decisionTime: true,
                frameRate: false
            }
        };
    }
    
    calculateAverage(times) {
        return times.reduce((a, b) => a + b, 0) / times.length;
    }
    
    checkPerformanceTargets(times) {
        return {
            decisionTime: times.every(t => t < this.config.maxDecisionTime),
            frameRate: this.performanceMetrics.frameRate >= 60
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

export default RustAIFramework;
