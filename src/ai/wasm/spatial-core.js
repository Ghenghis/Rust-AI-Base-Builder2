/**
 * WASM Spatial Core - JavaScript Implementation
 * Phase 3: Spatial algorithms for base building
 * Works as both WASM replacement and fallback
 */

// Grid dimensions for base building
const GRID_SIZE = 64;
const CELL_SIZE = 1; // 1 meter per cell in Rust

export class SpatialGrid {
    constructor(size = GRID_SIZE) {
        this.size = size;
        this.grid = new Float32Array(size * size);
        this.obstacles = new Set();
        this.structures = new Map();
    }
    
    getIndex(x, y) {
        if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
            return -1;
        }
        return y * this.size + x;
    }
    
    getCoordinates(index) {
        return {
            x: index % this.size,
            y: Math.floor(index / this.size)
        };
    }
    
    setValue(x, y, value) {
        const index = this.getIndex(x, y);
        if (index >= 0) {
            this.grid[index] = value;
        }
    }
    
    getValue(x, y) {
        const index = this.getIndex(x, y);
        return index >= 0 ? this.grid[index] : 0;
    }
    
    addObstacle(x, y) {
        const key = `${x},${y}`;
        this.obstacles.add(key);
        this.setValue(x, y, -1);
    }
    
    removeObstacle(x, y) {
        const key = `${x},${y}`;
        this.obstacles.delete(key);
        this.setValue(x, y, 0);
    }
    
    isObstacle(x, y) {
        return this.obstacles.has(`${x},${y}`);
    }
    
    addStructure(x, y, type) {
        const key = `${x},${y}`;
        this.structures.set(key, type);
        this.setValue(x, y, 1);
    }
    
    getStructure(x, y) {
        return this.structures.get(`${x},${y}`);
    }
    
    clear() {
        this.grid.fill(0);
        this.obstacles.clear();
        this.structures.clear();
    }
}

export class PathFinder {
    constructor(grid) {
        this.grid = grid;
    }
    
    // A* pathfinding algorithm
    findPath(startX, startY, endX, endY) {
        const start = { x: startX, y: startY };
        const end = { x: endX, y: endY };
        
        if (this.grid.isObstacle(endX, endY)) {
            return null; // Can't path to an obstacle
        }
        
        const openSet = [this.createNode(start, null, 0, this.heuristic(start, end))];
        const closedSet = new Set();
        
        while (openSet.length > 0) {
            // Get node with lowest f score
            openSet.sort((a, b) => a.f - b.f);
            const current = openSet.shift();
            
            // Check if we reached the goal
            if (current.x === end.x && current.y === end.y) {
                return this.reconstructPath(current);
            }
            
            closedSet.add(`${current.x},${current.y}`);
            
            // Check all neighbors
            const neighbors = this.getNeighbors(current);
            
            for (const neighbor of neighbors) {
                const key = `${neighbor.x},${neighbor.y}`;
                
                if (closedSet.has(key)) continue;
                if (this.grid.isObstacle(neighbor.x, neighbor.y)) continue;
                
                const g = current.g + 1;
                const h = this.heuristic(neighbor, end);
                const f = g + h;
                
                const existing = openSet.find(n => n.x === neighbor.x && n.y === neighbor.y);
                
                if (!existing) {
                    openSet.push(this.createNode(neighbor, current, g, f));
                } else if (g < existing.g) {
                    existing.parent = current;
                    existing.g = g;
                    existing.f = f;
                }
            }
        }
        
        return null; // No path found
    }
    
    createNode(pos, parent, g, f) {
        return {
            x: pos.x,
            y: pos.y,
            parent,
            g,
            f
        };
    }
    
    getNeighbors(node) {
        const neighbors = [];
        const dirs = [
            { x: 0, y: 1 },   // North
            { x: 1, y: 0 },   // East
            { x: 0, y: -1 },  // South
            { x: -1, y: 0 },  // West
            { x: 1, y: 1 },   // NE
            { x: 1, y: -1 },  // SE
            { x: -1, y: -1 }, // SW
            { x: -1, y: 1 }   // NW
        ];
        
        for (const dir of dirs) {
            const x = node.x + dir.x;
            const y = node.y + dir.y;
            
            if (x >= 0 && x < this.grid.size && y >= 0 && y < this.grid.size) {
                neighbors.push({ x, y });
            }
        }
        
        return neighbors;
    }
    
    heuristic(a, b) {
        // Euclidean distance
        const dx = Math.abs(a.x - b.x);
        const dy = Math.abs(a.y - b.y);
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    reconstructPath(node) {
        const path = [];
        let current = node;
        
        while (current) {
            path.unshift({ x: current.x, y: current.y });
            current = current.parent;
        }
        
        return path;
    }
}

export class SpatialAnalyzer {
    constructor(grid) {
        this.grid = grid;
    }
    
    // Find open spaces for building
    findOpenSpaces(minSize = 3) {
        const spaces = [];
        const visited = new Set();
        
        for (let y = 0; y < this.grid.size; y++) {
            for (let x = 0; x < this.grid.size; x++) {
                const key = `${x},${y}`;
                
                if (!visited.has(key) && !this.grid.isObstacle(x, y) && !this.grid.getStructure(x, y)) {
                    const space = this.floodFill(x, y, visited);
                    
                    if (space.length >= minSize) {
                        spaces.push({
                            cells: space,
                            size: space.length,
                            center: this.calculateCenter(space),
                            bounds: this.calculateBounds(space)
                        });
                    }
                }
            }
        }
        
        return spaces.sort((a, b) => b.size - a.size);
    }
    
    floodFill(startX, startY, visited) {
        const space = [];
        const stack = [[startX, startY]];
        
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key)) continue;
            visited.add(key);
            
            if (!this.grid.isObstacle(x, y) && !this.grid.getStructure(x, y)) {
                space.push({ x, y });
                
                // Add neighbors
                const neighbors = [
                    [x + 1, y], [x - 1, y],
                    [x, y + 1], [x, y - 1]
                ];
                
                for (const [nx, ny] of neighbors) {
                    if (nx >= 0 && nx < this.grid.size && ny >= 0 && ny < this.grid.size) {
                        stack.push([nx, ny]);
                    }
                }
            }
        }
        
        return space;
    }
    
    calculateCenter(cells) {
        const sumX = cells.reduce((sum, cell) => sum + cell.x, 0);
        const sumY = cells.reduce((sum, cell) => sum + cell.y, 0);
        
        return {
            x: Math.round(sumX / cells.length),
            y: Math.round(sumY / cells.length)
        };
    }
    
    calculateBounds(cells) {
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        
        for (const cell of cells) {
            minX = Math.min(minX, cell.x);
            maxX = Math.max(maxX, cell.x);
            minY = Math.min(minY, cell.y);
            maxY = Math.max(maxY, cell.y);
        }
        
        return {
            minX, maxX, minY, maxY,
            width: maxX - minX + 1,
            height: maxY - minY + 1
        };
    }
    
    // Find choke points for defense
    findChokePoints() {
        const chokePoints = [];
        
        for (let y = 1; y < this.grid.size - 1; y++) {
            for (let x = 1; x < this.grid.size - 1; x++) {
                if (!this.grid.isObstacle(x, y)) {
                    const score = this.calculateChokeScore(x, y);
                    
                    if (score >= 2) {
                        chokePoints.push({
                            x, y,
                            score,
                            type: this.classifyChokePoint(x, y)
                        });
                    }
                }
            }
        }
        
        return chokePoints.sort((a, b) => b.score - a.score);
    }
    
    calculateChokeScore(x, y) {
        let walls = 0;
        
        // Check cardinal directions
        if (this.grid.isObstacle(x - 1, y)) walls++;
        if (this.grid.isObstacle(x + 1, y)) walls++;
        if (this.grid.isObstacle(x, y - 1)) walls++;
        if (this.grid.isObstacle(x, y + 1)) walls++;
        
        return walls;
    }
    
    classifyChokePoint(x, y) {
        const northSouth = this.grid.isObstacle(x, y - 1) && this.grid.isObstacle(x, y + 1);
        const eastWest = this.grid.isObstacle(x - 1, y) && this.grid.isObstacle(x + 1, y);
        
        if (northSouth && eastWest) return 'intersection';
        if (northSouth) return 'vertical_corridor';
        if (eastWest) return 'horizontal_corridor';
        return 'corner';
    }
    
    // Calculate defense coverage
    calculateCoverage(turretPositions, range = 5) {
        const covered = new Set();
        
        for (const turret of turretPositions) {
            const cells = this.getCellsInRange(turret.x, turret.y, range);
            
            for (const cell of cells) {
                covered.add(`${cell.x},${cell.y}`);
            }
        }
        
        const totalCells = this.grid.size * this.grid.size;
        const coverage = covered.size / totalCells;
        
        return {
            coveredCells: covered.size,
            totalCells,
            percentage: coverage * 100,
            uncoveredAreas: this.findUncoveredAreas(covered)
        };
    }
    
    getCellsInRange(cx, cy, range) {
        const cells = [];
        
        for (let y = cy - range; y <= cy + range; y++) {
            for (let x = cx - range; x <= cx + range; x++) {
                if (x >= 0 && x < this.grid.size && y >= 0 && y < this.grid.size) {
                    const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
                    
                    if (dist <= range && this.hasLineOfSight(cx, cy, x, y)) {
                        cells.push({ x, y });
                    }
                }
            }
        }
        
        return cells;
    }
    
    hasLineOfSight(x1, y1, x2, y2) {
        // Bresenham's line algorithm
        const dx = Math.abs(x2 - x1);
        const dy = Math.abs(y2 - y1);
        const sx = x1 < x2 ? 1 : -1;
        const sy = y1 < y2 ? 1 : -1;
        let err = dx - dy;
        let x = x1;
        let y = y1;
        
        while (x !== x2 || y !== y2) {
            if (this.grid.isObstacle(x, y)) {
                return false;
            }
            
            const e2 = 2 * err;
            
            if (e2 > -dy) {
                err -= dy;
                x += sx;
            }
            
            if (e2 < dx) {
                err += dx;
                y += sy;
            }
        }
        
        return true;
    }
    
    findUncoveredAreas(covered) {
        const uncovered = [];
        
        for (let y = 0; y < this.grid.size; y++) {
            for (let x = 0; x < this.grid.size; x++) {
                const key = `${x},${y}`;
                
                if (!covered.has(key) && !this.grid.isObstacle(x, y)) {
                    uncovered.push({ x, y });
                }
            }
        }
        
        return uncovered;
    }
}

// WASM-compatible interface
export class WASMSpatialCore {
    constructor() {
        this.grid = new SpatialGrid();
        this.pathFinder = new PathFinder(this.grid);
        this.analyzer = new SpatialAnalyzer(this.grid);
    }
    
    // WASM-style exports
    find_path(startX, startY, endX, endY) {
        return this.pathFinder.findPath(startX, startY, endX, endY);
    }
    
    analyze_space(minSize) {
        return this.analyzer.findOpenSpaces(minSize);
    }
    
    find_choke_points() {
        return this.analyzer.findChokePoints();
    }
    
    calculate_coverage(turretPositions, range) {
        return this.analyzer.calculateCoverage(turretPositions, range);
    }
    
    add_obstacle(x, y) {
        this.grid.addObstacle(x, y);
    }
    
    add_structure(x, y, type) {
        this.grid.addStructure(x, y, type);
    }
    
    clear_grid() {
        this.grid.clear();
    }
    
    get_grid_data() {
        return this.grid.grid;
    }
    
    set_grid_data(data) {
        this.grid.grid = new Float32Array(data);
    }
}

// Export for both WASM and JavaScript usage
export default WASMSpatialCore;
