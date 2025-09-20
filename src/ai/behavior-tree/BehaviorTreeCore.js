/**
 * Goal-Oriented Behavior Tree Core System
 * Based on AAA game patterns (Horizon Zero Dawn architecture)
 * Implements modular GOBT with utility AI scoring
 */

export class BehaviorTreeNode {
    constructor(name, type = 'action') {
        this.name = name;
        this.type = type; // 'action', 'condition', 'composite', 'decorator'
        this.children = [];
        this.parent = null;
        this.status = 'ready'; // 'ready', 'running', 'success', 'failure'
        this.blackboard = null;
    }

    addChild(child) {
        child.parent = this;
        this.children.push(child);
        return this;
    }

    setBlackboard(blackboard) {
        this.blackboard = blackboard;
        this.children.forEach(child => child.setBlackboard(blackboard));
    }

    async execute(context) {
        throw new Error(`Execute method must be implemented by ${this.constructor.name}`);
    }

    reset() {
        this.status = 'ready';
        this.children.forEach(child => child.reset());
    }
}

export class CompositeNode extends BehaviorTreeNode {
    constructor(name, type) {
        super(name, 'composite');
        this.compositeType = type; // 'sequence', 'selector', 'parallel'
    }
}

export class SequenceNode extends CompositeNode {
    constructor(name) {
        super(name, 'sequence');
    }

    async execute(context) {
        this.status = 'running';
        
        for (const child of this.children) {
            const result = await child.execute(context);
            
            if (result === 'failure') {
                this.status = 'failure';
                return 'failure';
            }
            
            if (result === 'running') {
                return 'running';
            }
        }
        
        this.status = 'success';
        return 'success';
    }
}

export class SelectorNode extends CompositeNode {
    constructor(name) {
        super(name, 'selector');
    }

    async execute(context) {
        this.status = 'running';
        
        for (const child of this.children) {
            const result = await child.execute(context);
            
            if (result === 'success') {
                this.status = 'success';
                return 'success';
            }
            
            if (result === 'running') {
                return 'running';
            }
        }
        
        this.status = 'failure';
        return 'failure';
    }
}

export class ParallelNode extends CompositeNode {
    constructor(name, successPolicy = 'all') {
        super(name, 'parallel');
        this.successPolicy = successPolicy; // 'all', 'any', 'majority'
    }

    async execute(context) {
        this.status = 'running';
        
        const results = await Promise.all(
            this.children.map(child => child.execute(context))
        );
        
        const successes = results.filter(r => r === 'success').length;
        const failures = results.filter(r => r === 'failure').length;
        const running = results.filter(r => r === 'running').length;
        
        if (running > 0) {
            return 'running';
        }
        
        switch (this.successPolicy) {
            case 'all':
                this.status = successes === this.children.length ? 'success' : 'failure';
                break;
            case 'any':
                this.status = successes > 0 ? 'success' : 'failure';
                break;
            case 'majority':
                this.status = successes > failures ? 'success' : 'failure';
                break;
        }
        
        return this.status;
    }
}

export class ActionNode extends BehaviorTreeNode {
    constructor(name, actionFunction) {
        super(name, 'action');
        this.actionFunction = actionFunction;
    }

    async execute(context) {
        this.status = 'running';
        
        try {
            const result = await this.actionFunction(context, this.blackboard);
            this.status = result ? 'success' : 'failure';
            return this.status;
        } catch (error) {
            console.error(`Action ${this.name} failed:`, error);
            this.status = 'failure';
            return 'failure';
        }
    }
}

export class ConditionNode extends BehaviorTreeNode {
    constructor(name, conditionFunction) {
        super(name, 'condition');
        this.conditionFunction = conditionFunction;
    }

    async execute(context) {
        try {
            const result = await this.conditionFunction(context, this.blackboard);
            this.status = result ? 'success' : 'failure';
            return this.status;
        } catch (error) {
            console.error(`Condition ${this.name} failed:`, error);
            this.status = 'failure';
            return 'failure';
        }
    }
}

export class Blackboard {
    constructor() {
        this.data = new Map();
        this.listeners = new Map();
    }

    set(key, value) {
        const oldValue = this.data.get(key);
        this.data.set(key, value);
        
        // Notify listeners
        if (this.listeners.has(key)) {
            this.listeners.get(key).forEach(callback => {
                callback(value, oldValue);
            });
        }
    }

    has(key) {
        return this.data.has(key);
    }

    delete(key) {
        return this.data.delete(key);
    }

    clear() {
        this.data.clear();
    }

    subscribe(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);
    }

    unsubscribe(key, callback) {
        if (this.listeners.has(key)) {
            const callbacks = this.listeners.get(key);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
}

export class BehaviorTree {
    constructor(rootNode) {
        this.root = rootNode;
        this.blackboard = new Blackboard();
        this.isRunning = false;
        this.tickInterval = null;
        this.debugMode = false;
        this.executionHistory = [];
        
        // Set blackboard for all nodes
        this.root.setBlackboard(this.blackboard);
    }

    async tick(context) {
        if (!this.isRunning) return;
        
        const startTime = performance.now();
        
        try {
            const result = await this.execute(context);
            
            const executionTime = performance.now() - startTime;
            
            if (this.debugMode) {
                this.executionHistory.push({
                    timestamp: Date.now(),
                    result,
                    executionTime,
                    context: { ...context }
                });
                
                // Keep only last 100 executions
                if (this.executionHistory.length > 100) {
                    this.executionHistory.shift();
                }
                
                console.log(`BT Execution: ${result} (${executionTime.toFixed(2)}ms)`);
            }
            
            // Reset tree if completed
            if (result === 'success' || result === 'failure') {
                this.root.reset();
            }
            
            return result;
        } catch (error) {
            console.error('Behavior tree execution error:', error);
            this.root.reset();
            return 'failure';
        }
    }

    start(tickRate = 60) {
        if (this.isRunning) return;
        
        this.isRunning = true;
        const tickInterval = 1000 / tickRate; // Convert to milliseconds
        
        this.tickInterval = setInterval(() => {
            this.tick({});
        }, tickInterval);
    }

    stop() {
        this.isRunning = false;
        if (this.tickInterval) {
            clearInterval(this.tickInterval);
            this.tickInterval = null;
        }
    }

    enableDebug() {
        this.debugMode = true;
    }

    disableDebug() {
        this.debugMode = false;
    }

    getExecutionHistory() {
        return [...this.executionHistory];
    }

    getBlackboardData() {
        return Object.fromEntries(this.blackboard.data);
    }
}
