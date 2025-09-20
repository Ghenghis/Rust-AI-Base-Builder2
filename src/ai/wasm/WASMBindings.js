/**
 * WASM Bindings for Spatial Core
 * Phase 3: Bridge between JavaScript and WASM/Fallback
 * Auto-detects and uses real WASM or JavaScript fallback
 */

import WASMSpatialCoreJS from './spatial-core.js';

class WASMBindings {
    constructor() {
        this.module = null;
        this.ready = false;
        this.isWASM = false;
        this.initPromise = null;
    }
    
    async initialize() {
        if (this.initPromise) {
            return this.initPromise;
        }
        
        this.initPromise = this._doInitialize();
        return this.initPromise;
    }
    
    async _doInitialize() {
        try {
            // Try to load real WASM first
            const wasmModule = await this.loadWASM();
            
            if (wasmModule) {
                this.module = wasmModule;
                this.isWASM = true;
                console.log('WASM Spatial Core loaded successfully');
            } else {
                throw new Error('WASM not available');
            }
        } catch (error) {
            // Fall back to JavaScript implementation
            console.log('Using JavaScript fallback for Spatial Core');
            this.module = new WASMSpatialCoreJS();
            this.isWASM = false;
        }
        
        this.ready = true;
        return this;
    }
    
    async loadWASM() {
        // Check if WASM is supported
        if (typeof WebAssembly === 'undefined') {
            return null;
        }
        
        try {
            // Try to fetch WASM module
            const response = await fetch('/wasm/spatial_core.wasm');
            
            if (!response.ok) {
                return null;
            }
            
            // Compile and instantiate WASM
            const wasmBuffer = await response.arrayBuffer();
            const wasmModule = await WebAssembly.compile(wasmBuffer);
            const instance = await WebAssembly.instantiate(wasmModule, {
                env: this.createWASMEnv()
            });
            
            return instance.exports;
        } catch (error) {
            console.warn('Failed to load WASM:', error);
            return null;
        }
    }
    
    createWASMEnv() {
        return {
            memory: new WebAssembly.Memory({ initial: 256 }),
            log: (msg) => console.log(msg),
            error: (msg) => console.error(msg),
            Math_sqrt: Math.sqrt,
            Math_abs: Math.abs,
            Math_min: Math.min,
            Math_max: Math.max,
            Math_round: Math.round,
            Math_floor: Math.floor,
            Math_ceil: Math.ceil
        };
    }
    
    // Pathfinding
    async findPath(start, end, obstacles = []) {
        if (!this.ready) {
            await this.initialize();
        }
        
        // Add obstacles to grid
        for (const obstacle of obstacles) {
            this.module.add_obstacle(obstacle.x, obstacle.y);
        }
        
        const path = this.module.find_path(
            start.x, start.y,
            end.x, end.y
        );
        
        // Clear obstacles after pathfinding
        this.module.clear_grid();
        
        return path;
    }
    
    // Spatial analysis
    async analyzeSpace(gridData, minSize = 3) {
        if (!this.ready) {
            await this.initialize();
        }
        
        if (gridData) {
            this.module.set_grid_data(gridData);
        }
        
        return this.module.analyze_space(minSize);
    }
    
    // Defense analysis
    async findChokePoints(gridData) {
        if (!this.ready) {
            await this.initialize();
        }
        
        if (gridData) {
            this.module.set_grid_data(gridData);
        }
        
        return this.module.find_choke_points();
    }
    
    async calculateCoverage(turretPositions, range = 5, gridData = null) {
        if (!this.ready) {
            await this.initialize();
        }
        
        if (gridData) {
            this.module.set_grid_data(gridData);
        }
        
        return this.module.calculate_coverage(turretPositions, range);
    }
    
    // Structure placement
    async addStructure(x, y, type) {
        if (!this.ready) {
            await this.initialize();
        }
        
        this.module.add_structure(x, y, type);
        return true;
    }
    
    async addObstacle(x, y) {
        if (!this.ready) {
            await this.initialize();
        }
        
        this.module.add_obstacle(x, y);
        return true;
    }
    
    // Grid management
    async clearGrid() {
        if (!this.ready) {
            await this.initialize();
        }
        
        this.module.clear_grid();
        return true;
    }
    
    async getGridData() {
        if (!this.ready) {
            await this.initialize();
        }
        
        return this.module.get_grid_data();
    }
    
    // Utility functions
    isReady() {
        return this.ready;
    }
    
    isUsingWASM() {
        return this.isWASM;
    }
    
    getStatus() {
        return {
            ready: this.ready,
            usingWASM: this.isWASM,
            moduleType: this.isWASM ? 'WebAssembly' : 'JavaScript'
        };
    }
}

// Advanced spatial operations using the bindings
export class SpatialOperations {
    constructor() {
        this.bindings = new WASMBindings();
    }
    
    async initialize() {
        await this.bindings.initialize();
        return this;
    }
    
    // Find optimal base location
    async findOptimalBaseLocation(terrain, resourceNodes, threats) {
        const spaces = await this.bindings.analyzeSpace(terrain, 9);
        
        if (spaces.length === 0) {
            return null;
        }
        
        // Score each space
        const scoredSpaces = spaces.map(space => {
            const score = this.scoreBaseLocation(
                space,
                resourceNodes,
                threats
            );
            
            return { ...space, score };
        });
        
        // Sort by score
        scoredSpaces.sort((a, b) => b.score - a.score);
        
        return scoredSpaces[0];
    }
    
    scoreBaseLocation(space, resourceNodes, threats) {
        let score = 0;
        
        // Size bonus
        score += space.size * 0.1;
        
        // Resource proximity
        for (const node of resourceNodes) {
            const dist = this.distance(space.center, node);
            score += Math.max(0, 100 - dist) * 0.5;
        }
        
        // Threat avoidance
        for (const threat of threats) {
            const dist = this.distance(space.center, threat);
            score += dist * 0.3;
        }
        
        // Shape regularity
        const aspectRatio = space.bounds.width / space.bounds.height;
        const regularityScore = 1 - Math.abs(aspectRatio - 1);
        score += regularityScore * 20;
        
        return score;
    }
    
    distance(a, b) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    // Plan turret placement
    async planTurretPlacement(baseLayout, maxTurrets = 4) {
        const chokePoints = await this.bindings.findChokePoints(baseLayout);
        const positions = [];
        
        // Place at choke points first
        for (let i = 0; i < Math.min(chokePoints.length, maxTurrets); i++) {
            positions.push({
                x: chokePoints[i].x,
                y: chokePoints[i].y,
                priority: 'high'
            });
        }
        
        // Fill remaining with corner positions
        if (positions.length < maxTurrets) {
            const corners = this.findCorners(baseLayout);
            
            for (const corner of corners) {
                if (positions.length >= maxTurrets) break;
                
                positions.push({
                    x: corner.x,
                    y: corner.y,
                    priority: 'medium'
                });
            }
        }
        
        // Calculate coverage
        const coverage = await this.bindings.calculateCoverage(positions, 5);
        
        return {
            positions,
            coverage,
            effectiveness: this.calculateEffectiveness(coverage)
        };
    }
    
    findCorners(layout) {
        // Simple corner detection
        const corners = [];
        const size = Math.sqrt(layout.length);
        
        // Check corners of the layout
        const cornerPositions = [
            { x: 0, y: 0 },
            { x: size - 1, y: 0 },
            { x: 0, y: size - 1 },
            { x: size - 1, y: size - 1 }
        ];
        
        for (const pos of cornerPositions) {
            const index = pos.y * size + pos.x;
            
            if (layout[index] !== 0) {
                corners.push(pos);
            }
        }
        
        return corners;
    }
    
    calculateEffectiveness(coverage) {
        const percentage = coverage.percentage;
        
        if (percentage >= 80) return 'excellent';
        if (percentage >= 60) return 'good';
        if (percentage >= 40) return 'moderate';
        if (percentage >= 20) return 'poor';
        return 'very poor';
    }
    
    // Honeycomb planning
    async planHoneycomb(coreLayout) {
        const spaces = await this.bindings.analyzeSpace(coreLayout, 1);
        const honeycombCells = [];
        
        for (const space of spaces) {
            for (const cell of space.cells) {
                if (this.isPerimeter(cell, coreLayout)) {
                    honeycombCells.push({
                        x: cell.x,
                        y: cell.y,
                        layer: 1
                    });
                }
            }
        }
        
        return {
            cells: honeycombCells,
            layers: this.groupByLayer(honeycombCells),
            cost: this.calculateHoneycombCost(honeycombCells)
        };
    }
    
    isPerimeter(cell, layout) {
        const size = Math.sqrt(layout.length);
        const neighbors = [
            { x: cell.x - 1, y: cell.y },
            { x: cell.x + 1, y: cell.y },
            { x: cell.x, y: cell.y - 1 },
            { x: cell.x, y: cell.y + 1 }
        ];
        
        for (const neighbor of neighbors) {
            if (neighbor.x < 0 || neighbor.x >= size ||
                neighbor.y < 0 || neighbor.y >= size) {
                return true;
            }
            
            const index = neighbor.y * size + neighbor.x;
            
            if (layout[index] === 0) {
                return true;
            }
        }
        
        return false;
    }
    
    groupByLayer(cells) {
        const layers = {};
        
        for (const cell of cells) {
            if (!layers[cell.layer]) {
                layers[cell.layer] = [];
            }
            
            layers[cell.layer].push(cell);
        }
        
        return layers;
    }
    
    calculateHoneycombCost(cells) {
        const wallCost = 50; // Wood per wall
        const foundationCost = 100; // Wood per foundation
        
        return {
            walls: cells.length * wallCost,
            foundations: Math.ceil(cells.length / 4) * foundationCost,
            total: cells.length * wallCost + Math.ceil(cells.length / 4) * foundationCost
        };
    }
}

// Singleton instances
let bindingsInstance = null;
let operationsInstance = null;

export async function getWASMBindings() {
    if (!bindingsInstance) {
        bindingsInstance = new WASMBindings();
        await bindingsInstance.initialize();
    }
    
    return bindingsInstance;
}

export async function getSpatialOperations() {
    if (!operationsInstance) {
        operationsInstance = new SpatialOperations();
        await operationsInstance.initialize();
    }
    
    return operationsInstance;
}

// Export all classes
export {
    WASMBindings,
    SpatialOperations
};

export default {
    getWASMBindings,
    getSpatialOperations,
    WASMBindings,
    SpatialOperations
};
