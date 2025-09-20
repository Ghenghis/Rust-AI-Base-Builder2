// Fixed Behavior Tree System with proper execute method
export class BehaviorTree {
    constructor() {
        this.root = null;
        this.blackboard = new Map();
    }
    
    async execute(context) {
        if (!this.root) {
            return 'failure';
        }
        
        return await this.root.execute(context);
    }
    
    tick(context) {
        return this.execute(context);
    }
    
    setRoot(node) {
        this.root = node;
    }
    
    setBlackboard(key, value) {
        this.blackboard.set(key, value);
    }
    
    getBlackboard(key) {
        return this.blackboard.get(key);
    }
}

export class BehaviorNode {
    constructor() {
        this.status = 'ready';
    }
    
    async execute(context) {
        return 'success';
    }
    
    reset() {
        this.status = 'ready';
    }
}

export class Sequence extends BehaviorNode {
    constructor(children = []) {
        super();
        this.children = children;
    }
    
    async execute(context) {
        for (const child of this.children) {
            const result = await child.execute(context);
            if (result !== 'success') {
                return result;
            }
        }
        return 'success';
    }
}

export class Selector extends BehaviorNode {
    constructor(children = []) {
        super();
        this.children = children;
    }
    
    async execute(context) {
        for (const child of this.children) {
            const result = await child.execute(context);
            if (result === 'success') {
                return result;
            }
        }
        return 'failure';
    }
}

export class ActionNode extends BehaviorNode {
    constructor(actionFunc) {
        super();
        this.actionFunc = actionFunc;
    }
    
    async execute(context) {
        try {
            const result = await this.actionFunc(context);
            return result ? 'success' : 'failure';
        } catch (error) {
            console.error('Action failed:', error);
            return 'failure';
        }
    }
}

export class ConditionNode extends BehaviorNode {
    constructor(conditionFunc) {
        super();
        this.conditionFunc = conditionFunc;
    }
    
    async execute(context) {
        try {
            const result = await this.conditionFunc(context);
            return result ? 'success' : 'failure';
        } catch (error) {
            console.error('Condition check failed:', error);
            return 'failure';
        }
    }
}

export default BehaviorTree;
