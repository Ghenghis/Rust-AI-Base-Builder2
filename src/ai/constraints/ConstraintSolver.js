/**
 * Constraint Satisfaction System for Complex Building Rules
 * Phase 3: Advanced constraint solving for Rust base construction
 */

export class Constraint {
    constructor(name, variables, type, parameters = {}) {
        this.name = name;
        this.variables = variables;
        this.type = type;
        this.parameters = parameters;
        this.weight = parameters.weight || 1.0;
        this.isHard = parameters.isHard !== false; // Default to hard constraint
    }

    evaluate(assignment) {
        const values = this.variables.map(v => assignment[v]);
        
        switch (this.type) {
            case 'building_adjacency':
                return this.evaluateAdjacency(values);
            case 'structural_support':
                return this.evaluateSupport(values);
            case 'resource_limit':
                return this.evaluateResourceLimit(values);
            case 'defense_coverage':
                return this.evaluateDefenseCoverage(values);
            case 'accessibility':
                return this.evaluateAccessibility(values);
            case 'foundation_requirement':
                return this.evaluateFoundation(values);
            default:
                return true;
        }
    }

    evaluateAdjacency(values) {
        const [building1, building2] = values;
        if (!building1 || !building2) return true;
        
        const distance = this.calculateDistance(building1.position, building2.position);
        const minDistance = this.parameters.minDistance || 1;
        const maxDistance = this.parameters.maxDistance || Infinity;
        
        return distance >= minDistance && distance <= maxDistance;
    }

    evaluateSupport(values) {
        const [structure] = values;
        if (!structure) return true;
        
        const requiredSupports = this.parameters.requiredSupports || 1;
        const actualSupports = structure.supports ? structure.supports.length : 0;
        
        return actualSupports >= requiredSupports;
    }

    evaluateResourceLimit(values) {
        const totalCost = values.reduce((sum, building) => {
            if (!building || !building.cost) return sum;
            return sum + Object.values(building.cost).reduce((a, b) => a + b, 0);
        }, 0);
        
        return totalCost <= (this.parameters.maxCost || Infinity);
    }

    evaluateDefenseCoverage(values) {
        const [defenseStructure] = values;
        if (!defenseStructure) return true;
        
        const coverageRadius = this.parameters.coverageRadius || 5;
        const requiredCoverage = this.parameters.requiredCoverage || 0.8;
        
        // Simplified coverage calculation
        return defenseStructure.coverageArea >= requiredCoverage;
    }

    evaluateAccessibility(values) {
        const [structure] = values;
        if (!structure) return true;
        
        const maxPathLength = this.parameters.maxPathLength || 10;
        return structure.pathToEntrance <= maxPathLength;
    }

    evaluateFoundation(values) {
        const [building] = values;
        if (!building) return true;
        
        return building.hasFoundation === true;
    }

    calculateDistance(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
}

export class ConstraintSatisfactionProblem {
    constructor() {
        this.variables = new Map();
        this.domains = new Map();
        this.constraints = [];
        this.assignment = new Map();
    }

    addVariable(name, domain) {
        this.variables.set(name, { name, domain });
        this.domains.set(name, [...domain]);
        return this;
    }

    addConstraint(constraint) {
        this.constraints.push(constraint);
        return this;
    }

    getVariables() {
        return Array.from(this.variables.keys());
    }

    getDomain(variable) {
        return this.domains.get(variable) || [];
    }

    isComplete() {
        return this.assignment.size === this.variables.size;
    }

    isConsistent(variable, value) {
        const tempAssignment = new Map(this.assignment);
        tempAssignment.set(variable, value);
        
        for (const constraint of this.constraints) {
            if (constraint.variables.includes(variable)) {
                const assignment = {};
                for (const v of constraint.variables) {
                    if (tempAssignment.has(v)) {
                        assignment[v] = tempAssignment.get(v);
                    }
                }
                
                // Only check if all variables are assigned
                if (constraint.variables.every(v => v in assignment)) {
                    if (!constraint.evaluate(assignment)) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }

    assign(variable, value) {
        this.assignment.set(variable, value);
    }

    unassign(variable) {
        this.assignment.delete(variable);
    }

    getAssignment() {
        return Object.fromEntries(this.assignment);
    }
}

export class RustBuildingConstraintSolver {
    constructor() {
        this.csp = new ConstraintSatisfactionProblem();
        this.heuristics = {
            variableOrdering: 'mrv', // Most Remaining Values
            valueOrdering: 'lcv',    // Least Constraining Value
            inference: 'ac3'         // Arc Consistency
        };
    }

    setupBuildingProblem(baseLayout, availablePositions, resources) {
        // Clear previous problem
        this.csp = new ConstraintSatisfactionProblem();
        
        // Add variables for each building position
        for (let i = 0; i < baseLayout.buildings.length; i++) {
            const building = baseLayout.buildings[i];
            const domain = this.generatePositionDomain(building, availablePositions);
            this.csp.addVariable(`building_${i}`, domain);
        }
        
        // Add structural constraints
        this.addStructuralConstraints(baseLayout);
        
        // Add resource constraints
        this.addResourceConstraints(resources);
        
        // Add defense constraints
        this.addDefenseConstraints(baseLayout);
        
        // Add accessibility constraints
        this.addAccessibilityConstraints(baseLayout);
        
        return this.csp;
    }

    generatePositionDomain(building, availablePositions) {
        return availablePositions
            .filter(pos => this.isValidPosition(building, pos))
            .map(pos => ({
                ...building,
                position: pos,
                cost: this.calculateBuildingCost(building, pos),
                hasFoundation: pos.hasFoundation || false,
                supports: this.findNearbySupports(pos, availablePositions),
                coverageArea: this.calculateCoverageArea(building, pos),
                pathToEntrance: this.calculatePathLength(pos, { x: 0, y: 0, z: 0 })
            }));
    }

    isValidPosition(building, position) {
        // Check basic validity (terrain, obstacles, etc.)
        if (position.y < 0) return false;
        if (position.isObstacle) return false;
        
        // Check building-specific requirements
        if (building.type === 'foundation' && position.terrain !== 'solid') return false;
        if (building.type === 'wall' && !position.hasFoundation) return false;
        
        return true;
    }

    calculateBuildingCost(building, position) {
        const baseCost = building.baseCost || { wood: 50, stone: 25 };
        const terrainMultiplier = position.terrainDifficulty || 1.0;
        
        const cost = {};
        for (const [resource, amount] of Object.entries(baseCost)) {
            cost[resource] = Math.ceil(amount * terrainMultiplier);
        }
        
        return cost;
    }

    findNearbySupports(position, availablePositions) {
        return availablePositions.filter(pos => {
            const distance = this.calculateDistance(position, pos);
            return distance <= 3 && pos.type === 'support';
        });
    }

    calculateCoverageArea(building, position) {
        if (building.type !== 'defense') return 0;
        
        const radius = building.range || 5;
        return Math.PI * radius * radius;
    }

    calculatePathLength(from, to) {
        // Simplified Manhattan distance
        return Math.abs(from.x - to.x) + Math.abs(from.z - to.z);
    }

    calculateDistance(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    addStructuralConstraints(baseLayout) {
        // Foundation requirements
        for (let i = 0; i < baseLayout.buildings.length; i++) {
            const building = baseLayout.buildings[i];
            if (building.requiresFoundation) {
                this.csp.addConstraint(new Constraint(
                    `foundation_${i}`,
                    [`building_${i}`],
                    'foundation_requirement',
                    { isHard: true }
                ));
            }
        }
        
        // Structural support constraints
        for (let i = 0; i < baseLayout.buildings.length; i++) {
            const building = baseLayout.buildings[i];
            if (building.requiresSupport) {
                this.csp.addConstraint(new Constraint(
                    `support_${i}`,
                    [`building_${i}`],
                    'structural_support',
                    { requiredSupports: building.minSupports || 1, isHard: true }
                ));
            }
        }
        
        // Adjacency constraints
        for (let i = 0; i < baseLayout.buildings.length; i++) {
            for (let j = i + 1; j < baseLayout.buildings.length; j++) {
                this.csp.addConstraint(new Constraint(
                    `adjacency_${i}_${j}`,
                    [`building_${i}`, `building_${j}`],
                    'building_adjacency',
                    { minDistance: 1, maxDistance: 10, isHard: false, weight: 0.5 }
                ));
            }
        }
    }

    addResourceConstraints(resources) {
        const allBuildings = this.csp.getVariables();
        
        for (const [resource, available] of Object.entries(resources)) {
            this.csp.addConstraint(new Constraint(
                `resource_${resource}`,
                allBuildings,
                'resource_limit',
                { maxCost: available, resource, isHard: true }
            ));
        }
    }

    addDefenseConstraints(baseLayout) {
        const defenseBuildings = this.csp.getVariables().filter((_, i) => 
            baseLayout.buildings[i].type === 'defense'
        );
        
        for (const building of defenseBuildings) {
            this.csp.addConstraint(new Constraint(
                `defense_coverage_${building}`,
                [building],
                'defense_coverage',
                { coverageRadius: 5, requiredCoverage: 0.8, isHard: false, weight: 0.8 }
            ));
        }
    }

    addAccessibilityConstraints(baseLayout) {
        const allBuildings = this.csp.getVariables();
        
        for (const building of allBuildings) {
            this.csp.addConstraint(new Constraint(
                `accessibility_${building}`,
                [building],
                'accessibility',
                { maxPathLength: 15, isHard: false, weight: 0.6 }
            ));
        }
    }

    async solve(maxIterations = 10000) {
        const startTime = performance.now();
        
        try {
            const solution = await this.backtrackingSearch(maxIterations);
            
            const executionTime = performance.now() - startTime;
            
            return {
                solution,
                executionTime,
                iterations: this.iterations || 0,
                isComplete: solution !== null,
                satisfiedConstraints: solution ? this.countSatisfiedConstraints(solution) : 0,
                totalConstraints: this.csp.constraints.length
            };
        } catch (error) {
            return {
                solution: null,
                error: error.message,
                executionTime: performance.now() - startTime
            };
        }
    }

    async backtrackingSearch(maxIterations) {
        this.iterations = 0;
        
        const result = await this.backtrackRecursive(maxIterations);
        return result ? this.csp.getAssignment() : null;
    }

    async backtrackRecursive(maxIterations) {
        if (++this.iterations > maxIterations) {
            throw new Error('Maximum iterations exceeded');
        }
        
        if (this.csp.isComplete()) {
            return true;
        }
        
        const variable = this.selectUnassignedVariable();
        const values = this.orderDomainValues(variable);
        
        for (const value of values) {
            if (this.csp.isConsistent(variable, value)) {
                this.csp.assign(variable, value);
                
                // Apply inference (simplified AC-3)
                const inferences = this.makeInferences(variable, value);
                
                const result = await this.backtrackRecursive(maxIterations);
                if (result) return true;
                
                // Backtrack
                this.csp.unassign(variable);
                this.undoInferences(inferences);
            }
        }
        
        return false;
    }

    selectUnassignedVariable() {
        const unassigned = this.csp.getVariables().filter(v => !this.csp.assignment.has(v));
        
        if (this.heuristics.variableOrdering === 'mrv') {
            // Most Remaining Values heuristic
            return unassigned.reduce((best, current) => {
                const currentDomain = this.csp.getDomain(current);
                const bestDomain = this.csp.getDomain(best);
                return currentDomain.length < bestDomain.length ? current : best;
            });
        }
        
        return unassigned[0];
    }

    orderDomainValues(variable) {
        const domain = this.csp.getDomain(variable);
        
        if (this.heuristics.valueOrdering === 'lcv') {
            // Least Constraining Value heuristic
            return domain.sort((a, b) => {
                const constraintsA = this.countConstrainingValues(variable, a);
                const constraintsB = this.countConstrainingValues(variable, b);
                return constraintsA - constraintsB;
            });
        }
        
        return domain;
    }

    countConstrainingValues(variable, value) {
        // Simplified: count how many constraints this assignment would affect
        let count = 0;
        
        for (const constraint of this.csp.constraints) {
            if (constraint.variables.includes(variable)) {
                count++;
            }
        }
        
        return count;
    }

    makeInferences(variable, value) {
        // Simplified inference - in a full implementation, this would be AC-3
        return [];
    }

    undoInferences(inferences) {
        // Undo any domain reductions made during inference
        for (const inference of inferences) {
            // Restore domain values
        }
    }

    countSatisfiedConstraints(solution) {
        let satisfied = 0;
        
        for (const constraint of this.csp.constraints) {
            const assignment = {};
            let allAssigned = true;
            
            for (const variable of constraint.variables) {
                if (variable in solution) {
                    assignment[variable] = solution[variable];
                } else {
                    allAssigned = false;
                    break;
                }
            }
            
            if (allAssigned && constraint.evaluate(assignment)) {
                satisfied++;
            }
        }
        
        return satisfied;
    }
}

export default RustBuildingConstraintSolver;
