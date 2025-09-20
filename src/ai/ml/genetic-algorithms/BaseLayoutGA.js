/**
 * Genetic Algorithm for Rust Base Layout Optimization
 * Evolves optimal base designs through evolutionary computation
 */

export class BaseLayoutGA {
    constructor(options = {}) {
        this.populationSize = options.populationSize || 50;
        this.generations = options.generations || 100;
        this.mutationRate = options.mutationRate || 0.1;
        this.crossoverRate = options.crossoverRate || 0.8;
        this.elitismRate = options.elitismRate || 0.1;
        
        this.gridSize = options.gridSize || { width: 16, height: 16 };
        this.maxBuildings = options.maxBuildings || 50;
        this.resourceConstraints = options.resourceConstraints || {
            wood: 5000,
            stone: 3000,
            metal: 1000
        };
        
        this.population = [];
        this.generation = 0;
        this.bestIndividual = null;
        this.fitnessHistory = [];
        
        // Building types and their properties
        this.buildingTypes = {
            foundation: { cost: { wood: 100 }, defense: 1, utility: 2, size: 1 },
            wall: { cost: { wood: 50, stone: 25 }, defense: 5, utility: 0, size: 1 },
            door: { cost: { wood: 75, metal: 25 }, defense: 3, utility: 3, size: 1 },
            window: { cost: { wood: 50, metal: 10 }, defense: 2, utility: 2, size: 1 },
            roof: { cost: { wood: 100, stone: 50 }, defense: 2, utility: 1, size: 1 },
            stairs: { cost: { wood: 150 }, defense: 1, utility: 4, size: 1 },
            furnace: { cost: { stone: 200, wood: 50 }, defense: 0, utility: 8, size: 2 },
            workbench: { cost: { wood: 500, metal: 100 }, defense: 0, utility: 10, size: 2 },
            storage: { cost: { wood: 250 }, defense: 1, utility: 6, size: 2 },
            bed: { cost: { wood: 100, metal: 50 }, defense: 0, utility: 5, size: 2 },
            turret: { cost: { metal: 500, stone: 200 }, defense: 15, utility: 2, size: 3 },
            trap: { cost: { metal: 200, wood: 100 }, defense: 8, utility: 1, size: 1 },
            gate: { cost: { wood: 300, metal: 100 }, defense: 6, utility: 4, size: 2 }
        };
        
        this.objectives = options.objectives || {
            defense: 0.4,
            utility: 0.3,
            efficiency: 0.2,
            accessibility: 0.1
        };
    }

    /**
     * Initialize the genetic algorithm
     */
    initialize() {
        console.log(`Initializing Genetic Algorithm with population size: ${this.populationSize}`);
        this.population = this.createInitialPopulation();
        this.evaluatePopulation();
        this.generation = 0;
        this.fitnessHistory = [];
    }

    /**
     * Create initial population of random base layouts
     */
    createInitialPopulation() {
        const population = [];
        
        for (let i = 0; i < this.populationSize; i++) {
            const individual = this.createRandomIndividual();
            population.push(individual);
        }
        
        return population;
    }

    /**
     * Create a random individual (base layout)
     */
    createRandomIndividual() {
        const buildings = [];
        const grid = this.createEmptyGrid();
        let resourcesUsed = { wood: 0, stone: 0, metal: 0 };
        
        // Always start with foundations
        const foundationCount = Math.floor(Math.random() * 10) + 5;
        for (let i = 0; i < foundationCount; i++) {
            const position = this.findValidPosition(grid, 'foundation');
            if (position && this.canAfford(resourcesUsed, 'foundation')) {
                buildings.push({
                    type: 'foundation',
                    x: position.x,
                    z: position.z,
                    rotation: 0
                });
                this.placeOnGrid(grid, position.x, position.z, 'foundation');
                resourcesUsed = this.addCost(resourcesUsed, 'foundation');
            }
        }
        
        // Add other buildings randomly
        const buildingTypesList = Object.keys(this.buildingTypes).filter(type => type !== 'foundation');
        
        while (buildings.length < this.maxBuildings) {
            const buildingType = buildingTypesList[Math.floor(Math.random() * buildingTypesList.length)];
            const position = this.findValidPosition(grid, buildingType);
            
            if (position && this.canAfford(resourcesUsed, buildingType)) {
                buildings.push({
                    type: buildingType,
                    x: position.x,
                    z: position.z,
                    rotation: Math.floor(Math.random() * 4) * 90
                });
                this.placeOnGrid(grid, position.x, position.z, buildingType);
                resourcesUsed = this.addCost(resourcesUsed, buildingType);
            } else {
                break; // Can't place more buildings
            }
        }
        
        return {
            buildings: buildings,
            fitness: 0,
            objectives: {},
            resourcesUsed: resourcesUsed,
            id: this.generateId()
        };
    }

    /**
     * Evaluate fitness for entire population
     */
    evaluatePopulation() {
        this.population.forEach(individual => {
            individual.fitness = this.calculateFitness(individual);
        });
        
        // Sort by fitness (descending)
        this.population.sort((a, b) => b.fitness - a.fitness);
        
        // Update best individual
        if (!this.bestIndividual || this.population[0].fitness > this.bestIndividual.fitness) {
            this.bestIndividual = { ...this.population[0] };
        }
        
        // Record fitness statistics
        const avgFitness = this.population.reduce((sum, ind) => sum + ind.fitness, 0) / this.population.length;
        this.fitnessHistory.push({
            generation: this.generation,
            best: this.population[0].fitness,
            average: avgFitness,
            worst: this.population[this.population.length - 1].fitness
        });
    }

    /**
     * Calculate fitness for an individual
     */
    calculateFitness(individual) {
        const objectives = {
            defense: this.calculateDefenseScore(individual),
            utility: this.calculateUtilityScore(individual),
            efficiency: this.calculateEfficiencyScore(individual),
            accessibility: this.calculateAccessibilityScore(individual)
        };
        
        individual.objectives = objectives;
        
        // Weighted sum of objectives
        let fitness = 0;
        for (const [objective, weight] of Object.entries(this.objectives)) {
            fitness += objectives[objective] * weight;
        }
        
        // Apply penalties
        fitness -= this.calculatePenalties(individual);
        
        return Math.max(0, fitness);
    }

    /**
     * Calculate defense score
     */
    calculateDefenseScore(individual) {
        let defenseScore = 0;
        const grid = this.createGridFromIndividual(individual);
        
        individual.buildings.forEach(building => {
            const buildingDef = this.buildingTypes[building.type];
            defenseScore += buildingDef.defense;
            
            // Bonus for defensive positioning
            if (building.type === 'turret' || building.type === 'trap') {
                const coverage = this.calculateCoverage(grid, building.x, building.z);
                defenseScore += coverage * 2;
            }
            
            // Bonus for wall connectivity
            if (building.type === 'wall') {
                const connectivity = this.calculateWallConnectivity(grid, building.x, building.z);
                defenseScore += connectivity;
            }
        });
        
        // Normalize to 0-100 range
        return Math.min(100, defenseScore / individual.buildings.length * 10);
    }

    /**
     * Calculate utility score
     */
    calculateUtilityScore(individual) {
        let utilityScore = 0;
        const buildingCounts = {};
        
        individual.buildings.forEach(building => {
            const buildingDef = this.buildingTypes[building.type];
            utilityScore += buildingDef.utility;
            buildingCounts[building.type] = (buildingCounts[building.type] || 0) + 1;
        });
        
        // Bonus for balanced building types
        const essentialBuildings = ['furnace', 'workbench', 'storage', 'bed'];
        const essentialCount = essentialBuildings.filter(type => buildingCounts[type] > 0).length;
        utilityScore += essentialCount * 5;
        
        // Penalty for too many of the same type
        Object.values(buildingCounts).forEach(count => {
            if (count > 5) {
                utilityScore -= (count - 5) * 2;
            }
        });
        
        return Math.max(0, Math.min(100, utilityScore / individual.buildings.length * 8));
    }

    /**
     * Calculate efficiency score (resource usage vs benefit)
     */
    calculateEfficiencyScore(individual) {
        const totalCost = individual.resourcesUsed.wood + individual.resourcesUsed.stone + individual.resourcesUsed.metal;
        const totalBenefit = individual.buildings.reduce((sum, building) => {
            const buildingDef = this.buildingTypes[building.type];
            return sum + buildingDef.defense + buildingDef.utility;
        }, 0);
        
        if (totalCost === 0) return 0;
        
        const efficiency = (totalBenefit / totalCost) * 1000;
        return Math.min(100, efficiency);
    }

    /**
     * Calculate accessibility score
     */
    calculateAccessibilityScore(individual) {
        const grid = this.createGridFromIndividual(individual);
        let accessibilityScore = 0;
        
        // Check for doors and pathways
        const doorCount = individual.buildings.filter(b => b.type === 'door').length;
        accessibilityScore += Math.min(20, doorCount * 5);
        
        // Check for internal connectivity
        const connectivity = this.calculateInternalConnectivity(grid);
        accessibilityScore += connectivity * 80;
        
        return Math.min(100, accessibilityScore);
    }

    /**
     * Calculate penalties for invalid layouts
     */
    calculatePenalties(individual) {
        let penalties = 0;
        
        // Resource constraint penalties
        Object.keys(this.resourceConstraints).forEach(resource => {
            if (individual.resourcesUsed[resource] > this.resourceConstraints[resource]) {
                penalties += (individual.resourcesUsed[resource] - this.resourceConstraints[resource]) / 100;
            }
        });
        
        // Structural penalties
        const foundationCount = individual.buildings.filter(b => b.type === 'foundation').length;
        const nonFoundationCount = individual.buildings.length - foundationCount;
        
        if (nonFoundationCount > foundationCount * 2) {
            penalties += (nonFoundationCount - foundationCount * 2) * 5;
        }
        
        return penalties;
    }

    /**
     * Run one generation of the genetic algorithm
     */
    evolve() {
        const newPopulation = [];
        const eliteCount = Math.floor(this.populationSize * this.elitismRate);
        
        // Keep elite individuals
        for (let i = 0; i < eliteCount; i++) {
            newPopulation.push({ ...this.population[i] });
        }
        
        // Generate offspring through crossover and mutation
        while (newPopulation.length < this.populationSize) {
            const parent1 = this.selectParent();
            const parent2 = this.selectParent();
            
            let offspring;
            if (Math.random() < this.crossoverRate) {
                offspring = this.crossover(parent1, parent2);
            } else {
                offspring = { ...parent1 };
            }
            
            if (Math.random() < this.mutationRate) {
                offspring = this.mutate(offspring);
            }
            
            newPopulation.push(offspring);
        }
        
        this.population = newPopulation;
        this.generation++;
        this.evaluatePopulation();
    }

    /**
     * Select parent using tournament selection
     */
    selectParent() {
        const tournamentSize = 3;
        const tournament = [];
        
        for (let i = 0; i < tournamentSize; i++) {
            const randomIndex = Math.floor(Math.random() * this.population.length);
            tournament.push(this.population[randomIndex]);
        }
        
        tournament.sort((a, b) => b.fitness - a.fitness);
        return tournament[0];
    }

    /**
     * Crossover two parents to create offspring
     */
    crossover(parent1, parent2) {
        const crossoverPoint = Math.floor(Math.random() * Math.min(parent1.buildings.length, parent2.buildings.length));
        
        const offspring = {
            buildings: [
                ...parent1.buildings.slice(0, crossoverPoint),
                ...parent2.buildings.slice(crossoverPoint)
            ],
            fitness: 0,
            objectives: {},
            resourcesUsed: { wood: 0, stone: 0, metal: 0 },
            id: this.generateId()
        };
        
        // Recalculate resource usage
        offspring.buildings.forEach(building => {
            offspring.resourcesUsed = this.addCost(offspring.resourcesUsed, building.type);
        });
        
        // Remove duplicates and invalid placements
        offspring.buildings = this.cleanupBuildings(offspring.buildings);
        
        return offspring;
    }

    /**
     * Mutate an individual
     */
    mutate(individual) {
        const mutated = { ...individual };
        mutated.buildings = [...individual.buildings];
        mutated.id = this.generateId();
        
        const mutationType = Math.random();
        
        if (mutationType < 0.3) {
            // Add a building
            this.addRandomBuilding(mutated);
        } else if (mutationType < 0.6) {
            // Remove a building
            this.removeRandomBuilding(mutated);
        } else if (mutationType < 0.8) {
            // Move a building
            this.moveRandomBuilding(mutated);
        } else {
            // Change building type
            this.changeRandomBuildingType(mutated);
        }
        
        // Recalculate resource usage
        mutated.resourcesUsed = { wood: 0, stone: 0, metal: 0 };
        mutated.buildings.forEach(building => {
            mutated.resourcesUsed = this.addCost(mutated.resourcesUsed, building.type);
        });
        
        return mutated;
    }

    /**
     * Run the complete genetic algorithm
     */
    async run() {
        console.log(`Starting Genetic Algorithm optimization for ${this.generations} generations`);
        
        this.initialize();
        
        for (let gen = 0; gen < this.generations; gen++) {
            this.evolve();
            
            if (gen % 10 === 0) {
                console.log(`Generation ${gen}: Best fitness = ${this.bestIndividual.fitness.toFixed(2)}`);
            }
            
            // Allow UI updates
            if (gen % 5 === 0) {
                await new Promise(resolve => setTimeout(resolve, 1));
            }
        }
        
        console.log(`Genetic Algorithm completed. Best fitness: ${this.bestIndividual.fitness.toFixed(2)}`);
        
        return {
            bestLayout: this.bestIndividual,
            fitnessHistory: this.fitnessHistory,
            finalGeneration: this.generation,
            convergenceData: this.analyzeConvergence()
        };
    }

    /**
     * Analyze convergence characteristics
     */
    analyzeConvergence() {
        if (this.fitnessHistory.length < 10) return null;
        
        const recent = this.fitnessHistory.slice(-10);
        const improvement = recent[recent.length - 1].best - recent[0].best;
        const diversity = this.calculatePopulationDiversity();
        
        return {
            recentImprovement: improvement,
            populationDiversity: diversity,
            converged: improvement < 0.01 && diversity < 0.1,
            stagnationGenerations: this.countStagnationGenerations()
        };
    }

    /**
     * Calculate population diversity
     */
    calculatePopulationDiversity() {
        const fitnessValues = this.population.map(ind => ind.fitness);
        const mean = fitnessValues.reduce((sum, val) => sum + val, 0) / fitnessValues.length;
        const variance = fitnessValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / fitnessValues.length;
        return Math.sqrt(variance) / mean;
    }

    /**
     * Count generations without improvement
     */
    countStagnationGenerations() {
        if (this.fitnessHistory.length < 2) return 0;
        
        let stagnation = 0;
        const bestFitness = this.fitnessHistory[this.fitnessHistory.length - 1].best;
        
        for (let i = this.fitnessHistory.length - 2; i >= 0; i--) {
            if (this.fitnessHistory[i].best >= bestFitness - 0.01) {
                stagnation++;
            } else {
                break;
            }
        }
        
        return stagnation;
    }

    /**
     * Helper methods
     */
    createEmptyGrid() {
        return Array(this.gridSize.height).fill(null).map(() => Array(this.gridSize.width).fill(null));
    }

    createGridFromIndividual(individual) {
        const grid = this.createEmptyGrid();
        individual.buildings.forEach(building => {
            if (building.x >= 0 && building.x < this.gridSize.width && 
                building.z >= 0 && building.z < this.gridSize.height) {
                grid[building.z][building.x] = building.type;
            }
        });
        return grid;
    }

    findValidPosition(grid, buildingType) {
        const size = this.buildingTypes[buildingType].size;
        const attempts = 100;
        
        for (let i = 0; i < attempts; i++) {
            const x = Math.floor(Math.random() * (this.gridSize.width - size + 1));
            const z = Math.floor(Math.random() * (this.gridSize.height - size + 1));
            
            if (this.isPositionValid(grid, x, z, size)) {
                return { x, z };
            }
        }
        
        return null;
    }

    isPositionValid(grid, x, z, size) {
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                if (x + dx >= this.gridSize.width || z + dz >= this.gridSize.height) {
                    return false;
                }
                if (grid[z + dz][x + dx] !== null) {
                    return false;
                }
            }
        }
        return true;
    }

    placeOnGrid(grid, x, z, buildingType) {
        const size = this.buildingTypes[buildingType].size;
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                grid[z + dz][x + dx] = buildingType;
            }
        }
    }

    canAfford(resourcesUsed, buildingType) {
        const cost = this.buildingTypes[buildingType].cost;
        for (const [resource, amount] of Object.entries(cost)) {
            if ((resourcesUsed[resource] || 0) + amount > this.resourceConstraints[resource]) {
                return false;
            }
        }
        return true;
    }

    addCost(resourcesUsed, buildingType) {
        const cost = this.buildingTypes[buildingType].cost;
        const newResources = { ...resourcesUsed };
        for (const [resource, amount] of Object.entries(cost)) {
            newResources[resource] = (newResources[resource] || 0) + amount;
        }
        return newResources;
    }

    generateId() {
        return `individual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Export best layout for use in game
     */
    exportBestLayout() {
        if (!this.bestIndividual) {
            throw new Error('No best individual found. Run the algorithm first.');
        }

        return {
            entities: this.bestIndividual.buildings.map(building => ({
                prefabName: building.type,
                x: building.x * 25 - 100, // Convert back to game coordinates
                y: 0,
                z: building.z * 25 - 100,
                rotationY: building.rotation
            })),
            metadata: {
                fitness: this.bestIndividual.fitness,
                objectives: this.bestIndividual.objectives,
                resourcesUsed: this.bestIndividual.resourcesUsed,
                generatedBy: 'BaseLayoutGA',
                timestamp: new Date().toISOString()
            }
        };
    }

    /**
     * Get optimization statistics
     */
    getStatistics() {
        return {
            generation: this.generation,
            populationSize: this.populationSize,
            bestFitness: this.bestIndividual?.fitness || 0,
            averageFitness: this.population.length > 0 ? 
                this.population.reduce((sum, ind) => sum + ind.fitness, 0) / this.population.length : 0,
            fitnessHistory: this.fitnessHistory,
            convergenceData: this.analyzeConvergence()
        };
    }
}

export default BaseLayoutGA;
