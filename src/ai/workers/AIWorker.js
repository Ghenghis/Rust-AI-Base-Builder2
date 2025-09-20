/**
 * AI Worker Thread for Parallel Computation
 * Handles pathfinding, utility evaluation, HTN planning, and constraint solving
 */

import { AStar, CollisionDetector, Vector3 } from '../utility/SpatialAlgorithms.js';
import { RustBaseUtilityAI } from '../utility/UtilityAI.js';
import { HTNPlanner, RustBaseHTNDomain } from '../htn/HTNPlanner.js';

class AIWorkerCore {
    constructor() {
        this.pathfinder = null;
        this.utilityAI = null;
        this.htnDomain = null;
        this.collisionDetector = null;
    }

    async initialize() {
        this.utilityAI = new RustBaseUtilityAI();
        this.htnDomain = new RustBaseHTNDomain();
        this.collisionDetector = new CollisionDetector();
    }

    // TODO: Consider extracting helper methods to reduce complexity
    // TODO: Consider extracting helper methods to reduce complexity
    async executeTask(taskType, data) {
        const startTime = performance.now();
        let result = null;

        try {
            switch (taskType) {
                case 'pathfinding':
                    result = await this.handlePathfinding(data);
                    break;
                case 'utility_evaluation':
                    result = await this.handleUtilityEvaluation(data);
                    break;
                case 'htn_planning':
                    result = await this.handleHTNPlanning(data);
                    break;
                case 'constraint_solving':
                    result = await this.handleConstraintSolving(data);
                    break;
                case 'collision_detection':
                    result = await this.handleCollisionDetection(data);
                    break;
                default:
                    throw new Error(`Unknown task type: ${taskType}`);
            }

            const executionTime = performance.now() - startTime;
            
            return {
                result,
                performance: {
                    executionTime,
                    memoryUsage: this.getMemoryUsage(),
                    taskType
                }
            };
        } catch (error) {
            throw new Error(`Task execution failed: ${error.message}`);
        }
    }

    async handlePathfinding(data) {
        const { algorithm, start, goal, obstacles, gridSize } = data;
        
        if (!this.pathfinder || 
            this.pathfinder.gridSize.x !== gridSize.x ||
            this.pathfinder.gridSize.y !== gridSize.y ||
            this.pathfinder.gridSize.z !== gridSize.z) {
            this.pathfinder = new AStar(gridSize);
        }

        // Clear and set obstacles
        this.pathfinder.obstacles.clear();
        if (obstacles) {
            for (const obstacle of obstacles) {
                this.pathfinder.addObstacle(new Vector3(obstacle.x, obstacle.y, obstacle.z));
            }
        }

        const startVec = new Vector3(start.x, start.y, start.z);
        const goalVec = new Vector3(goal.x, goal.y, goal.z);

        const pathResult = this.pathfinder.findPath(startVec, goalVec);
        
        return {
            path: pathResult.path ? pathResult.path.map(p => ({ x: p.x, y: p.y, z: p.z })) : null,
            cost: pathResult.cost,
            iterations: pathResult.iterations,
            executionTime: pathResult.executionTime,
            algorithm
        };
    }

    async handleUtilityEvaluation(data) {
        const { context, options, chunkIndex } = data;
        
        const evaluations = this.utilityAI.evaluate(context, options);
        
        return {
            evaluations,
            chunkIndex,
            optionCount: options.length
        };
    }

    async handleHTNPlanning(data) {
        const { goalTasks, initialState, plannerConfig } = data;
        
        // Configure planner
        if (plannerConfig.maxDepth) {
            this.htnDomain.planner.setMaxDepth(plannerConfig.maxDepth);
        }
        if (plannerConfig.maxTime) {
            this.htnDomain.planner.setMaxPlanningTime(plannerConfig.maxTime);
        }

        // Create initial state
        const state = new this.htnDomain.planner.constructor.HTNState();
        
        // Set resources
        if (initialState.resources) {
            Object.entries(initialState.resources).forEach(([resource, amount]) => {
                state.setResource(resource, amount);
            });
        }

        // Set facts
        if (initialState.facts) {
            for (const fact of initialState.facts) {
                state.addFact(fact);
            }
        }

        const plan = await this.htnDomain.planner.plan(goalTasks, state);
        
        return {
            plan: plan ? {
                steps: plan.getSteps(),
                totalCost: plan.totalCost,
                executionTime: plan.executionTime,
                isValid: plan.isValid
            } : null,
            plannerConfig
        };
    }

    async handleConstraintSolving(data) {
        const { variables, constraints, domains, strategy, randomSeed } = data;
        
        const solver = new ConstraintSolver(strategy, randomSeed);
        const result = solver.solve(variables, constraints, domains);
        
        return result;
    }

    // TODO: Consider extracting helper methods to reduce complexity
    // TODO: Consider extracting helper methods to reduce complexity
    async handleCollisionDetection(data) {
        const { objects, queries } = data;
        
        // Clear and populate collision detector
        this.collisionDetector = new CollisionDetector();
        
        for (const obj of objects) {
            this.collisionDetector.addCollisionObject(
                obj.id,
                new Vector3(obj.position.x, obj.position.y, obj.position.z),
                new Vector3(obj.size.x, obj.size.y, obj.size.z),
                obj.type
            );
        }

        const results = [];
        for (const query of queries) {
            const collision = this.collisionDetector.checkCollision(
                new Vector3(query.position.x, query.position.y, query.position.z),
                new Vector3(query.size.x, query.size.y, query.size.z)
            );
            
            results.push({
                queryId: query.id,
                collision: collision.collision,
                collidingObject: collision.object ? {
                    id: collision.object.id,
                    type: collision.object.type
                } : null
            });
        }

        return { results };
    }

    getMemoryUsage() {
        if (typeof performance !== 'undefined' && performance.memory) {
            return {
                used: performance.memory.usedJSHeapSize,
                total: performance.memory.totalJSHeapSize,
                limit: performance.memory.jsHeapSizeLimit
            };
        }
        return null;
    }
}

// Simple Constraint Solver implementation
class ConstraintSolver {
    constructor(strategy = 'backtracking', randomSeed = 0) {
        this.strategy = strategy;
        this.randomSeed = randomSeed;
        this.random = this.createSeededRandom(randomSeed);
    }

    createSeededRandom(seed) {
        let state = seed;
        return () => {
            state = (state * 1664525 + 1013904223) % Math.pow(2, 32);
            return state / Math.pow(2, 32);
        };
    }

    solve(variables, constraints, domains) {
        const assignment = {};
        const startTime = performance.now();
        
        let solution = null;
        let satisfiedConstraints = 0;

        try {
            switch (this.strategy) {
                case 'backtracking':
                    solution = this.backtrackingSearch(variables, constraints, domains, assignment);
                    break;
                case 'forward_checking':
                    solution = this.forwardCheckingSearch(variables, constraints, domains, assignment);
                    break;
                case 'arc_consistency':
                    solution = this.arcConsistencySearch(variables, constraints, domains, assignment);
                    break;
                case 'min_conflicts':
                    solution = this.minConflictsSearch(variables, constraints, domains, assignment);
                    break;
                default:
                    solution = this.backtrackingSearch(variables, constraints, domains, assignment);
            }

            if (solution) {
                satisfiedConstraints = this.countSatisfiedConstraints(solution, constraints);
            }
        } catch (error) {
            // Return partial solution
            satisfiedConstraints = this.countSatisfiedConstraints(assignment, constraints);
        }

        const executionTime = performance.now() - startTime;

        return {
            solution,
            partialSolution: Object.keys(assignment).length > 0 ? assignment : null,
            satisfiedConstraints,
            totalConstraints: constraints.length,
            executionTime,
            strategy: this.strategy
        };
    }

    backtrackingSearch(variables, constraints, domains, assignment) {
        if (Object.keys(assignment).length === variables.length) {
            return { ...assignment };
        }

        const variable = this.selectUnassignedVariable(variables, assignment);
        const values = this.orderDomainValues(variable, domains[variable], assignment, constraints);

        for (const value of values) {
            assignment[variable] = value;

            if (this.isConsistent(variable, value, assignment, constraints)) {
                const result = this.backtrackingSearch(variables, constraints, domains, assignment);
                if (result) return result;
            }

            delete assignment[variable];
        }

        return null;
    }

    forwardCheckingSearch(variables, constraints, domains, assignment) {
        // Simplified forward checking - similar to backtracking for this implementation
        return this.backtrackingSearch(variables, constraints, domains, assignment);
    }

    arcConsistencySearch(variables, constraints, domains, assignment) {
        // Simplified arc consistency - similar to backtracking for this implementation
        return this.backtrackingSearch(variables, constraints, domains, assignment);
    }

    minConflictsSearch(variables, constraints, domains, assignment, maxSteps = 1000) {
        // Initialize with random assignment
        for (const variable of variables) {
            const domain = domains[variable];
            assignment[variable] = domain[Math.floor(this.random() * domain.length)];
        }

        for (let step = 0; step < maxSteps; step++) {
            const conflictedVariables = this.getConflictedVariables(assignment, constraints);
            
            if (conflictedVariables.length === 0) {
                return { ...assignment };
            }

            const variable = conflictedVariables[Math.floor(this.random() * conflictedVariables.length)];
            const bestValue = this.getMinConflictValue(variable, domains[variable], assignment, constraints);
            
            assignment[variable] = bestValue;
        }

        return null; // Failed to find solution
    }

    selectUnassignedVariable(variables, assignment) {
        return variables.find(v => !(v in assignment));
    }

    orderDomainValues(variable, domain, assignment, constraints) {
        // Simple ordering - could be improved with heuristics
        return [...domain];
    }

    isConsistent(variable, value, assignment, constraints) {
        for (const constraint of constraints) {
            if (!this.satisfiesConstraint(constraint, assignment)) {
                return false;
            }
        }
        return true;
    }

    satisfiesConstraint(constraint, assignment) {
        const { variables: constraintVars, type, parameters } = constraint;
        
        // Check if all variables in constraint are assigned
        const allAssigned = constraintVars.every(v => v in assignment);
        if (!allAssigned) return true; // Can't violate if not all assigned

        const values = constraintVars.map(v => assignment[v]);

        switch (type) {
            case 'not_equal':
                return values[0] !== values[1];
            case 'less_than':
                return values[0] < values[1];
            case 'greater_than':
                return values[0] > values[1];
            case 'sum_equals':
                return values.reduce((a, b) => a + b, 0) === parameters.target;
            case 'all_different':
                return new Set(values).size === values.length;
            default:
                return true;
        }
    }

    getConflictedVariables(assignment, constraints) {
        const conflicted = new Set();
        
        for (const constraint of constraints) {
            if (!this.satisfiesConstraint(constraint, assignment)) {
                for (const variable of constraint.variables) {
                    conflicted.add(variable);
                }
            }
        }

        return Array.from(conflicted);
    }

    getMinConflictValue(variable, domain, assignment, constraints) {
        let minConflicts = Infinity;
        let bestValue = domain[0];

        for (const value of domain) {
            const tempAssignment = { ...assignment, [variable]: value };
            const conflicts = this.countConflicts(tempAssignment, constraints);
            
            if (conflicts < minConflicts) {
                minConflicts = conflicts;
                bestValue = value;
            }
        }

        return bestValue;
    }

    countConflicts(assignment, constraints) {
        return constraints.filter(c => !this.satisfiesConstraint(c, assignment)).length;
    }

    countSatisfiedConstraints(assignment, constraints) {
        return constraints.filter(c => this.satisfiesConstraint(c, assignment)).length;
    }
}

// Worker message handling
const workerCore = new AIWorkerCore();
let isInitialized = false;

self.onmessage = async function(event) {
    const { id, type, data } = event.data;

    try {
        if (!isInitialized) {
            await workerCore.initialize();
            isInitialized = true;
        }

        const result = await workerCore.executeTask(type, data);
        
        self.postMessage({
            id,
            result: result.result,
            performance: result.performance
        });
    } catch (error) {
        self.postMessage({
            id,
            error: error.message
        });
    }
};
