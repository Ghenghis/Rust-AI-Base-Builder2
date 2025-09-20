/**
 * Web Workers Pool for Parallel AI Computation
 * Phase 3: Distributed processing for complex AI tasks
 */

export class AIWorkerPool {
    constructor(workerCount = navigator.hardwareConcurrency || 4) {
        this.workerCount = workerCount;
        this.workers = [];
        this.availableWorkers = [];
        this.taskQueue = [];
        this.activeTasks = new Map();
        this.taskIdCounter = 0;
        this.isInitialized = false;
    }

    async initialize() {
        if (this.isInitialized) return;

        console.log(`🔧 Initializing AI Worker Pool with ${this.workerCount} workers`);

        for (let i = 0; i < this.workerCount; i++) {
            const worker = new Worker(new URL('./AIWorker.js', import.meta.url), {
                type: 'module'
            });

            worker.onmessage = (event) => this.handleWorkerMessage(worker, event);
            worker.onerror = (error) => this.handleWorkerError(worker, error);

            this.workers.push(worker);
            this.availableWorkers.push(worker);
        }

        this.isInitialized = true;
        console.log('✅ AI Worker Pool initialized');
    }

    async executeTask(taskType, data, priority = 0) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        return new Promise((resolve, reject) => {
            const taskId = ++this.taskIdCounter;
            const task = {
                id: taskId,
                type: taskType,
                data,
                priority,
                resolve,
                reject,
                timestamp: performance.now()
            };

            this.taskQueue.push(task);
            this.taskQueue.sort((a, b) => b.priority - a.priority);
            
            this.processQueue();
        });
    }

    processQueue() {
        while (this.taskQueue.length > 0 && this.availableWorkers.length > 0) {
            const task = this.taskQueue.shift();
            const worker = this.availableWorkers.shift();

            this.activeTasks.set(worker, task);

            worker.postMessage({
                id: task.id,
                type: task.type,
                data: task.data
            });
        }
    }

    handleWorkerMessage(worker, event) {
        const { id, result, error, performance: perfData } = event.data;
        const task = this.activeTasks.get(worker);

        if (!task || task.id !== id) {
            console.warn('Received message for unknown task:', id);
            return;
        }

        this.activeTasks.delete(worker);
        this.availableWorkers.push(worker);

        if (error) {
            task.reject(new Error(error));
        } else {
            const executionTime = performance.now() - task.timestamp;
            task.resolve({
                result,
                executionTime,
                workerPerformance: perfData
            });
        }

        this.processQueue();
    }

    handleWorkerError(worker, error) {
        console.error('Worker error:', error);
        
        const task = this.activeTasks.get(worker);
        if (task) {
            this.activeTasks.delete(worker);
            task.reject(error);
        }

        // Remove failed worker and create replacement
        const workerIndex = this.workers.indexOf(worker);
        if (workerIndex !== -1) {
            this.workers.splice(workerIndex, 1);
            
            const availableIndex = this.availableWorkers.indexOf(worker);
            if (availableIndex !== -1) {
                this.availableWorkers.splice(availableIndex, 1);
            }

            // Create replacement worker
            this.createReplacementWorker();
        }
    }

    createReplacementWorker() {
        const worker = new Worker(new URL('./AIWorker.js', import.meta.url), {
            type: 'module'
        });

        worker.onmessage = (event) => this.handleWorkerMessage(worker, event);
        worker.onerror = (error) => this.handleWorkerError(worker, error);

        this.workers.push(worker);
        this.availableWorkers.push(worker);
    }

    async executeParallel(tasks) {
        const promises = tasks.map(task => 
            this.executeTask(task.type, task.data, task.priority || 0)
        );

        return Promise.all(promises);
    }

    getPoolStatus() {
        return {
            totalWorkers: this.workers.length,
            availableWorkers: this.availableWorkers.length,
            activeTasks: this.activeTasks.size,
            queuedTasks: this.taskQueue.length,
            isInitialized: this.isInitialized
        };
    }

    terminate() {
        for (const worker of this.workers) {
            worker.terminate();
        }
        
        this.workers = [];
        this.availableWorkers = [];
        this.activeTasks.clear();
        this.taskQueue = [];
        this.isInitialized = false;
    }
}

// Specialized AI task executors
export class ParallelPathfinding {
    constructor(workerPool) {
        this.workerPool = workerPool;
    }

    async findMultiplePaths(pathRequests) {
        const tasks = pathRequests.map(request => ({
            type: 'pathfinding',
            data: {
                algorithm: request.algorithm || 'astar',
                start: request.start,
                goal: request.goal,
                obstacles: request.obstacles,
                gridSize: request.gridSize
            },
            priority: request.priority || 0
        }));

        return await this.workerPool.executeParallel(tasks);
    }

    async findPathWithAlternatives(start, goal, obstacles, gridSize, alternativeCount = 3) {
        const tasks = [];
        
        // Main path
        tasks.push({
            type: 'pathfinding',
            data: { algorithm: 'astar', start, goal, obstacles, gridSize },
            priority: 10
        });

        // Alternative paths with slight variations
        for (let i = 0; i < alternativeCount; i++) {
            const variedGoal = {
                x: goal.x + (Math.random() - 0.5) * 4,
                y: goal.y,
                z: goal.z + (Math.random() - 0.5) * 4
            };

            tasks.push({
                type: 'pathfinding',
                data: { algorithm: 'jps', start, goal: variedGoal, obstacles, gridSize },
                priority: 5
            });
        }

        return await this.workerPool.executeParallel(tasks);
    }
}

export class ParallelUtilityEvaluation {
    constructor(workerPool) {
        this.workerPool = workerPool;
    }

    async evaluateOptions(context, options, chunkSize = 10) {
        const chunks = [];
        
        for (let i = 0; i < options.length; i += chunkSize) {
            chunks.push(options.slice(i, i + chunkSize));
        }

        const tasks = chunks.map((chunk, index) => ({
            type: 'utility_evaluation',
            data: {
                context,
                options: chunk,
                chunkIndex: index
            },
            priority: 5
        }));

        const results = await this.workerPool.executeParallel(tasks);
        
        // Combine results from all chunks
        const allEvaluations = [];
        for (const result of results) {
            allEvaluations.push(...result.result.evaluations);
        }

        // Sort by utility score
        allEvaluations.sort((a, b) => b.finalScore - a.finalScore);
        
        return allEvaluations;
    }
}

export class ParallelHTNPlanning {
    constructor(workerPool) {
        this.workerPool = workerPool;
    }

    async planWithBacktracking(goalTasks, initialState, maxAlternatives = 5) {
        const tasks = [];

        // Main planning task
        tasks.push({
            type: 'htn_planning',
            data: {
                goalTasks,
                initialState,
                plannerConfig: { maxDepth: 100, maxTime: 5000 }
            },
            priority: 10
        });

        // Alternative planning approaches
        for (let i = 0; i < maxAlternatives; i++) {
            tasks.push({
                type: 'htn_planning',
                data: {
                    goalTasks,
                    initialState,
                    plannerConfig: { 
                        maxDepth: 50 + i * 20, 
                        maxTime: 3000 + i * 1000,
                        heuristic: i % 2 === 0 ? 'greedy' : 'balanced'
                    }
                },
                priority: 5 - i
            });
        }

        const results = await this.workerPool.executeParallel(tasks);
        
        // Return the best valid plan
        const validPlans = results
            .filter(r => r.result && r.result.plan && r.result.plan.steps.length > 0)
            .sort((a, b) => a.result.plan.totalCost - b.result.plan.totalCost);

        return validPlans.length > 0 ? validPlans[0].result : null;
    }
}

export class ParallelConstraintSolver {
    constructor(workerPool) {
        this.workerPool = workerPool;
    }

    async solveConstraints(variables, constraints, domains) {
        const solverCount = Math.min(4, this.workerPool.workerCount);
        const tasks = [];

        for (let i = 0; i < solverCount; i++) {
            tasks.push({
                type: 'constraint_solving',
                data: {
                    variables,
                    constraints,
                    domains,
                    strategy: ['backtracking', 'forward_checking', 'arc_consistency', 'min_conflicts'][i % 4],
                    randomSeed: i * 1000
                },
                priority: 8
            });
        }

        const results = await this.workerPool.executeParallel(tasks);
        
        // Return the first valid solution or the best partial solution
        const validSolutions = results.filter(r => r.result && r.result.solution);
        
        if (validSolutions.length > 0) {
            return validSolutions[0].result;
        }

        // Return best partial solution
        const partialSolutions = results
            .filter(r => r.result && r.result.partialSolution)
            .sort((a, b) => b.result.satisfiedConstraints - a.result.satisfiedConstraints);

        return partialSolutions.length > 0 ? partialSolutions[0].result : null;
    }
}

// Global worker pool instance
let globalWorkerPool = null;

export function getGlobalWorkerPool() {
    if (!globalWorkerPool) {
        globalWorkerPool = new AIWorkerPool();
    }
    return globalWorkerPool;
}

export function terminateGlobalWorkerPool() {
    if (globalWorkerPool) {
        globalWorkerPool.terminate();
        globalWorkerPool = null;
    }
}

export default AIWorkerPool;
