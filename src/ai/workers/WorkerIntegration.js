/**
 * Worker Pool Integration for Parallel AI Processing
 */

import AIWorkerPool from '../workers/AIWorkerPool.js';

export class WorkerIntegration {
    constructor() {
        this.pool = new AIWorkerPool({ size: 4 });
    }
    
    async initialize() {
        await this.pool.initialize();
        console.log('Worker pool initialized with 4 workers');
    }
    
    async processParallel(tasks) {
        const promises = tasks.map(task => 
            this.pool.execute(task.type, task.data)
        );
        return await Promise.all(promises);
    }
    
    async processPathfinding(start, goal, obstacles) {
        return await this.pool.execute('pathfinding', {
            start, goal, obstacles
        });
    }
    
    async processUtilityScoring(options) {
        return await this.pool.execute('utility', { options });
    }
    
    terminate() {
        this.pool.terminate();
    }
}

export default WorkerIntegration;
