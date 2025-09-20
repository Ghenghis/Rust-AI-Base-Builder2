// WASM Fallback Implementation - Enhanced JavaScript version
export class WASMFallback {
    constructor() {
        this.ready = true;
        this.gridSize = 64; // 8x8 grid for Rust bases
    }
    
    // A* pathfinding algorithm implementation
    findPath(start, end, obstacles = []) {
        // Convert obstacles to Set for O(1) lookup
        const obstacleSet = new Set(obstacles.map(o => `${o.x},${o.y}`));
        
        // Priority queue implementation using array (simple version)
        const openList = [{
            x: start.x,
            y: start.y,
            g: 0,
            h: this.heuristic(start, end),
            f: this.heuristic(start, end),
            parent: null
        }];
        
        const closedSet = new Set();
        const visited = new Map();
        
        while (openList.length > 0) {
            // Get node with lowest f score
            openList.sort((a, b) => a.f - b.f);
            const current = openList.shift();
            const currentKey = `${current.x},${current.y}`;
            
            // Check if we reached the goal
            if (current.x === end.x && current.y === end.y) {
                return this.reconstructPath(current);
            }
            
            closedSet.add(currentKey);
            
            // Check all neighbors
            const neighbors = this.getNeighbors(current.x, current.y);
            
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;
                
                // Skip if obstacle or already evaluated
                if (obstacleSet.has(neighborKey) || closedSet.has(neighborKey)) {
                    continue;
                }
                
                const g = current.g + 1; // Distance from start
                const h = this.heuristic(neighbor, end); // Heuristic distance to end
                const f = g + h;
                
                // Check if we've seen this neighbor before with a better path
                if (visited.has(neighborKey) && visited.get(neighborKey).g <= g) {
                    continue;
                }
                
                // Add or update neighbor
                const node = {
                    x: neighbor.x,
                    y: neighbor.y,
                    g,
                    h,
                    f,
                    parent: current
                };
                
                visited.set(neighborKey, node);
                openList.push(node);
            }
        }
        
        // No path found, return direct line as fallback
        return this.getDirectPath(start, end);
    }
    
    // Manhattan distance heuristic
    heuristic(a, b) {
        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }
    
    // Get valid neighbors for a position
    getNeighbors(x, y) {
        const neighbors = [];
        const directions = [
            { x: 0, y: 1 },  // Up
            { x: 1, y: 0 },  // Right
            { x: 0, y: -1 }, // Down
            { x: -1, y: 0 }  // Left
        ];
        
        for (const dir of directions) {
            const nx = x + dir.x;
            const ny = y + dir.y;
            
            // Check bounds (assuming 8x8 grid)
            if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
                neighbors.push({ x: nx, y: ny });
            }
        }
        
        return neighbors;
    }
    
    // Reconstruct path from goal to start
    reconstructPath(node) {
        const path = [];
        let current = node;
        
        while (current) {
            path.unshift({ x: current.x, y: current.y });
            current = current.parent;
        }
        
        return path;
    }
    
    // Direct line path as fallback
    getDirectPath(start, end) {
        const path = [];
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        
        for (let i = 0; i <= steps; i++) {
            const t = steps > 0 ? i / steps : 0;
            path.push({
                x: Math.round(start.x + dx * t),
                y: Math.round(start.y + dy * t)
            });
        }
        
        return path;
    }
    
    // Analyze space for base building
    analyzeSpace(grid) {
        const analysis = {
            openSpaces: 0,
            obstacles: 0,
            clusters: [],
            chokePoints: [],
            buildableArea: 0,
            defensivePositions: []
        };
        
        // Basic analysis
        for (let i = 0; i < grid.length; i++) {
            if (grid[i] === 0) {
                analysis.openSpaces++;
            } else if (grid[i] === 1) {
                analysis.obstacles++;
            }
        }
        
        // Find buildable clusters
        analysis.clusters = this.findClusters(grid);
        
        // Find choke points
        analysis.chokePoints = this.findChokePoints(grid);
        
        // Calculate buildable area
        analysis.buildableArea = analysis.openSpaces / grid.length;
        
        // Find defensive positions
        analysis.defensivePositions = this.findDefensivePositions(grid);
        
        return analysis;
    }
    
    // Find connected clusters of open spaces
    findClusters(grid) {
        const visited = new Set();
        const clusters = [];
        const gridSize = Math.sqrt(grid.length);
        
        for (let i = 0; i < grid.length; i++) {
            if (grid[i] === 0 && !visited.has(i)) {
                const cluster = this.floodFill(grid, i, visited);
                if (cluster.length >= 3) { // Minimum cluster size
                    clusters.push(cluster);
                }
            }
        }
        
        return clusters.map(cluster => ({
            size: cluster.length,
            positions: cluster,
            center: this.getClusterCenter(cluster, gridSize)
        }));
    }
    
    // Flood fill to find connected components
    floodFill(grid, start, visited) {
        const cluster = [];
        const stack = [start];
        const gridSize = Math.sqrt(grid.length);
        
        while (stack.length > 0) {
            const index = stack.pop();
            
            if (visited.has(index)) continue;
            visited.add(index);
            
            if (grid[index] === 0) {
                cluster.push(index);
                
                const x = index % gridSize;
                const y = Math.floor(index / gridSize);
                
                // Add neighbors
                const neighbors = [
                    { x: x + 1, y },
                    { x: x - 1, y },
                    { x, y: y + 1 },
                    { x, y: y - 1 }
                ];
                
                for (const n of neighbors) {
                    if (n.x >= 0 && n.x < gridSize && n.y >= 0 && n.y < gridSize) {
                        const nIndex = n.y * gridSize + n.x;
                        if (!visited.has(nIndex)) {
                            stack.push(nIndex);
                        }
                    }
                }
            }
        }
        
        return cluster;
    }
    
    // Get center of a cluster
    getClusterCenter(cluster, gridSize) {
        let sumX = 0, sumY = 0;
        
        for (const index of cluster) {
            sumX += index % gridSize;
            sumY += Math.floor(index / gridSize);
        }
        
        return {
            x: Math.round(sumX / cluster.length),
            y: Math.round(sumY / cluster.length)
        };
    }
    
    // Find choke points (narrow passages)
    findChokePoints(grid) {
        const chokePoints = [];
        const gridSize = Math.sqrt(grid.length);
        
        for (let y = 1; y < gridSize - 1; y++) {
            for (let x = 1; x < gridSize - 1; x++) {
                const index = y * gridSize + x;
                
                if (grid[index] === 0) {
                    // Check if it's a narrow passage
                    const neighbors = [
                        grid[(y - 1) * gridSize + x], // North
                        grid[(y + 1) * gridSize + x], // South
                        grid[y * gridSize + (x - 1)], // West
                        grid[y * gridSize + (x + 1)]  // East
                    ];
                    
                    const walls = neighbors.filter(n => n === 1).length;
                    
                    if (walls >= 2) {
                        // Check if walls are opposite (making it a passage)
                        const northSouth = neighbors[0] === 1 && neighbors[1] === 1;
                        const eastWest = neighbors[2] === 1 && neighbors[3] === 1;
                        
                        if (northSouth || eastWest) {
                            chokePoints.push({ x, y, type: northSouth ? 'vertical' : 'horizontal' });
                        }
                    }
                }
            }
        }
        
        return chokePoints;
    }
    
    // Find good defensive positions
    findDefensivePositions(grid) {
        const positions = [];
        const gridSize = Math.sqrt(grid.length);
        
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                const index = y * gridSize + x;
                
                if (grid[index] === 0) {
                    const score = this.evaluateDefensivePosition(grid, x, y, gridSize);
                    
                    if (score > 0.5) { // Threshold for good defensive position
                        positions.push({ x, y, score });
                    }
                }
            }
        }
        
        // Sort by score and return top positions
        return positions.sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    // Evaluate how good a position is for defense
    evaluateDefensivePosition(grid, x, y, gridSize) {
        let score = 0;
        
        // Check surrounding coverage
        let walls = 0;
        let openings = 0;
        
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                
                const nx = x + dx;
                const ny = y + dy;
                
                if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
                    const index = ny * gridSize + nx;
                    if (grid[index] === 1) {
                        walls++;
                    } else {
                        openings++;
                    }
                }
            }
        }
        
        // Good defensive positions have some cover but aren't completely enclosed
        if (walls >= 2 && walls <= 5 && openings >= 2) {
            score = walls / 8;
            
            // Bonus for corner or edge positions
            if (x === 0 || x === gridSize - 1 || y === 0 || y === gridSize - 1) {
                score += 0.2;
            }
            
            // Bonus for elevation (if we had height data)
            // score += elevationBonus;
        }
        
        return Math.min(1, score);
    }
}

// Export singleton instance
const wasmFallback = new WASMFallback();
export default wasmFallback;
