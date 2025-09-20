/**
 * Spatial Algorithms for Rust Base Builder
 * A* Pathfinding, Octree Indexing, and Collision Detection
 */

export class Vector3 {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    add(other) {
        return new Vector3(this.x + other.x, this.y + other.y, this.z + other.z);
    }

    subtract(other) {
        return new Vector3(this.x - other.x, this.y - other.y, this.z - other.z);
    }

    multiply(scalar) {
        return new Vector3(this.x * scalar, this.y * scalar, this.z * scalar);
    }

    distance(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        const dz = this.z - other.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    manhattanDistance(other) {
        return Math.abs(this.x - other.x) + Math.abs(this.y - other.y) + Math.abs(this.z - other.z);
    }

    equals(other) {
        return this.x === other.x && this.y === other.y && this.z === other.z;
    }

    toString() {
        return `(${this.x}, ${this.y}, ${this.z})`;
    }
}

export class AStarNode {
    constructor(position, gCost = 0, hCost = 0, parent = null) {
        this.position = position;
        this.gCost = gCost; // Distance from start
        this.hCost = hCost; // Heuristic distance to goal
        this.fCost = gCost + hCost; // Total cost
        this.parent = parent;
    }

    updateCosts(gCost, hCost) {
        this.gCost = gCost;
        this.hCost = hCost;
        this.fCost = gCost + hCost;
    }
}

export class AStar {
    constructor(gridSize = { x: 100, y: 10, z: 100 }) {
        this.gridSize = gridSize;
        this.obstacles = new Set();
        this.neighbors = [
            new Vector3(1, 0, 0), new Vector3(-1, 0, 0),
            new Vector3(0, 0, 1), new Vector3(0, 0, -1),
            new Vector3(0, 1, 0), new Vector3(0, -1, 0)
        ];
    }

    addObstacle(position) {
        this.obstacles.add(this.positionToKey(position));
    }

    removeObstacle(position) {
        this.obstacles.delete(this.positionToKey(position));
    }

    isObstacle(position) {
        return this.obstacles.has(this.positionToKey(position));
    }

    isValidPosition(position) {
        return position.x >= 0 && position.x < this.gridSize.x &&
               position.y >= 0 && position.y < this.gridSize.y &&
               position.z >= 0 && position.z < this.gridSize.z &&
               !this.isObstacle(position);
    }

    positionToKey(position) {
        return `${position.x},${position.y},${position.z}`;
    }

    heuristic(a, b) {
        return a.manhattanDistance(b);
    }

    getNeighbors(position) {
        const neighbors = [];
        for (const offset of this.neighbors) {
            const neighbor = position.add(offset);
            if (this.isValidPosition(neighbor)) {
                neighbors.push(neighbor);
            }
        }
        return neighbors;
    }

    findPath(start, goal, maxIterations = 10000) {
        const startTime = performance.now();
        const pathfindingState = this._initializePathfinding(start, goal);
        
        let iterations = 0;
        
        while (pathfindingState.openSet.length > 0 && iterations < maxIterations) {
            iterations++;
            
            const current = this._getNextNode(pathfindingState.openSet);
            
            if (current.position.equals(goal)) {
                return this._buildSuccessResult(current, iterations, startTime);
            }
            
            pathfindingState.closedSet.add(this.positionToKey(current.position));
            this._processNeighbors(current, goal, pathfindingState);
        }
        
        return this._buildFailureResult(iterations, startTime);
    }

    _initializePathfinding(start, goal) {
        const openSet = [];
        const closedSet = new Set();
        const gScores = new Map();
        
        const startNode = new AStarNode(start, 0, this.heuristic(start, goal));
        openSet.push(startNode);
        gScores.set(this.positionToKey(start), 0);
        
        return { openSet, closedSet, gScores };
    }

    _getNextNode(openSet) {
        openSet.sort((a, b) => a.fCost - b.fCost);
        return openSet.shift();
    }

    _buildSuccessResult(finalNode, iterations, startTime) {
        const path = this._reconstructPath(finalNode);
        const executionTime = performance.now() - startTime;
        
        return {
            path,
            cost: finalNode.gCost,
            iterations,
            executionTime
        };
    }

    _reconstructPath(finalNode) {
        const path = [];
        let node = finalNode;
        while (node) {
            path.unshift(node.position);
            node = node.parent;
        }
        return path;
    }

    _processNeighbors(current, goal, pathfindingState) {
        for (const neighborPos of this.getNeighbors(current.position)) {
            const neighborKey = this.positionToKey(neighborPos);
            
            if (pathfindingState.closedSet.has(neighborKey)) continue;
            
            this._updateNeighborNode(current, neighborPos, goal, pathfindingState);
        }
    }

    _updateNeighborNode(current, neighborPos, goal, pathfindingState) {
        const neighborKey = this.positionToKey(neighborPos);
        const tentativeGScore = current.gCost + 1;
        const existingGScore = pathfindingState.gScores.get(neighborKey);
        
        if (existingGScore === undefined || tentativeGScore < existingGScore) {
            pathfindingState.gScores.set(neighborKey, tentativeGScore);
            
            const hCost = this.heuristic(neighborPos, goal);
            const neighborNode = new AStarNode(neighborPos, tentativeGScore, hCost, current);
            
            this._updateOpenSet(pathfindingState.openSet, neighborNode, neighborPos);
        }
    }

    _updateOpenSet(openSet, neighborNode, neighborPos) {
        const existingIndex = openSet.findIndex(n => n.position.equals(neighborPos));
        if (existingIndex !== -1) {
            openSet.splice(existingIndex, 1);
        }
        openSet.push(neighborNode);
    }

    _buildFailureResult(iterations, startTime) {
        const executionTime = performance.now() - startTime;
        return {
            path: null,
            cost: Infinity,
            iterations,
            executionTime
        };
    }
}

export class OctreeNode {
    constructor(center, size, maxDepth = 8, currentDepth = 0) {
        this.center = center;
        this.size = size;
        this.maxDepth = maxDepth;
        this.currentDepth = currentDepth;
        this.objects = [];
        this.children = null;
        this.isLeaf = true;
    }

    subdivide() {
        if (!this.isLeaf || this.currentDepth >= this.maxDepth) return;
        
        this.children = [];
        this.isLeaf = false;
        
        const halfSize = this.size / 2;
        const quarterSize = halfSize / 2;
        
        // Create 8 child nodes
        for (let x = -1; x <= 1; x += 2) {
            for (let y = -1; y <= 1; y += 2) {
                for (let z = -1; z <= 1; z += 2) {
                    const childCenter = new Vector3(
                        this.center.x + x * quarterSize,
                        this.center.y + y * quarterSize,
                        this.center.z + z * quarterSize
                    );
                    
                    this.children.push(new OctreeNode(
                        childCenter,
                        halfSize,
                        this.maxDepth,
                        this.currentDepth + 1
                    ));
                }
            }
        }
        
        // Redistribute objects to children
        for (const obj of this.objects) {
            this.insertIntoChildren(obj);
        }
        this.objects = [];
    }

    insert(object) {
        if (!this.contains(object.position)) return false;
        
        if (this.isLeaf) {
            this.objects.push(object);
            
            // Subdivide if too many objects
            if (this.objects.length > 10 && this.currentDepth < this.maxDepth) {
                this.subdivide();
            }
            
            return true;
        }
        
        return this.insertIntoChildren(object);
    }

    insertIntoChildren(object) {
        for (const child of this.children) {
            if (child.insert(object)) {
                return true;
            }
        }
        return false;
    }

    contains(position) {
        const halfSize = this.size / 2;
        return position.x >= this.center.x - halfSize &&
               position.x <= this.center.x + halfSize &&
               position.y >= this.center.y - halfSize &&
               position.y <= this.center.y + halfSize &&
               position.z >= this.center.z - halfSize &&
               position.z <= this.center.z + halfSize;
    }

    query(position, radius) {
        const results = [];
        this.queryRecursive(position, radius, results);
        return results;
    }

    queryRecursive(position, radius, results) {
        // Check if sphere intersects with this node
        const halfSize = this.size / 2;
        const dx = Math.max(0, Math.abs(position.x - this.center.x) - halfSize);
        const dy = Math.max(0, Math.abs(position.y - this.center.y) - halfSize);
        const dz = Math.max(0, Math.abs(position.z - this.center.z) - halfSize);
        const distanceSquared = dx * dx + dy * dy + dz * dz;
        
        if (distanceSquared > radius * radius) return;
        
        if (this.isLeaf) {
            for (const obj of this.objects) {
                if (obj.position.distance(position) <= radius) {
                    results.push(obj);
                }
            }
        } else {
            for (const child of this.children) {
                child.queryRecursive(position, radius, results);
            }
        }
    }
}

export class Octree {
    constructor(center, size, maxDepth = 8) {
        this.root = new OctreeNode(center, size, maxDepth);
        this.objectCount = 0;
    }

    insert(object) {
        if (this.root.insert(object)) {
            this.objectCount++;
            return true;
        }
        return false;
    }

    query(position, radius) {
        return this.root.query(position, radius);
    }

    clear() {
        this.root = new OctreeNode(this.root.center, this.root.size, this.root.maxDepth);
        this.objectCount = 0;
    }
}

export class CollisionDetector {
    constructor() {
        this.octree = new Octree(new Vector3(50, 5, 50), 100);
        this.collisionObjects = new Map();
    }

    addCollisionObject(id, position, size = new Vector3(1, 1, 1), type = 'building') {
        const obj = {
            id,
            position,
            size,
            type,
            bounds: {
                min: position.subtract(size.multiply(0.5)),
                max: position.add(size.multiply(0.5))
            }
        };
        
        this.collisionObjects.set(id, obj);
        this.octree.insert(obj);
    }

    removeCollisionObject(id) {
        if (this.collisionObjects.has(id)) {
            this.collisionObjects.delete(id);
            // Note: Octree removal would require rebuilding for efficiency
            // For now, we'll mark as removed and rebuild periodically
        }
    }

    checkCollision(position, size = new Vector3(1, 1, 1)) {
        const queryRadius = Math.max(size.x, size.y, size.z);
        const nearbyObjects = this.octree.query(position, queryRadius);
        
        const testBounds = {
            min: position.subtract(size.multiply(0.5)),
            max: position.add(size.multiply(0.5))
        };
        
        for (const obj of nearbyObjects) {
            if (this.boundsIntersect(testBounds, obj.bounds)) {
                return {
                    collision: true,
                    object: obj
                };
            }
        }
        
        return { collision: false };
    }

    boundsIntersect(a, b) {
        return a.min.x <= b.max.x && a.max.x >= b.min.x &&
               a.min.y <= b.max.y && a.max.y >= b.min.y &&
               a.min.z <= b.max.z && a.max.z >= b.min.z;
    }

    findValidPlacement(preferredPosition, size, searchRadius = 10) {
        const candidates = [];
        
        // Generate candidate positions in a spiral pattern
        for (let r = 1; r <= searchRadius; r++) {
            for (let angle = 0; angle < 360; angle += 15) {
                const radians = (angle * Math.PI) / 180;
                const x = preferredPosition.x + Math.cos(radians) * r;
                const z = preferredPosition.z + Math.sin(radians) * r;
                
                const candidate = new Vector3(x, preferredPosition.y, z);
                const collision = this.checkCollision(candidate, size);
                
                if (!collision.collision) {
                    candidates.push({
                        position: candidate,
                        distance: candidate.distance(preferredPosition)
                    });
                }
            }
        }
        
        // Sort by distance and return closest valid position
        candidates.sort((a, b) => a.distance - b.distance);
        return candidates.length > 0 ? candidates[0].position : null;
    }

    rebuildOctree() {
        this.octree.clear();
        for (const obj of this.collisionObjects.values()) {
            this.octree.insert(obj);
        }
    }
}

export default {
    Vector3,
    AStar,
    Octree,
    CollisionDetector
};
