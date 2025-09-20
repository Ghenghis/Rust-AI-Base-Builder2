# Phase 3 Architecture Guide: HTN Planning + WebAssembly Integration

## Overview

This guide provides comprehensive documentation for the Phase 3 architecture of the Rust Base Builder AI Framework, focusing on the integration of Hierarchical Task Network (HTN) planning, WebAssembly performance optimization, parallel processing, and constraint satisfaction systems.

## Core Components

### 1. Hierarchical Task Network (HTN) Planning

#### Architecture
```
HTNPlanner
├── Task (Abstract goals)
├── Method (Task decomposition strategies)
├── Operator (Primitive actions)
├── WorldState (Environment representation)
└── RustBaseHTNDomain (Rust-specific implementation)
```

#### Key Classes

**HTNTask**
```javascript
class HTNTask {
    constructor(name, parameters = {}, isPrimitive = false) {
        this.name = name;
        this.parameters = parameters;
        this.isPrimitive = isPrimitive;
    }
}
```

**HTNMethod**
```javascript
class HTNMethod {
    constructor(name, taskName, preconditions, subtasks) {
        this.name = name;
        this.taskName = taskName;
        this.preconditions = preconditions;
        this.subtasks = subtasks;
    }
}
```

**HTNOperator**
```javascript
class HTNOperator {
    constructor(name, preconditions, effects, cost = 1) {
        this.name = name;
        this.preconditions = preconditions;
        this.effects = effects;
        this.cost = cost;
    }
}
```

#### Usage Example
```javascript
import { RustBaseHTNDomain } from './src/ai/htn/HTNPlanner.js';

const planner = new RustBaseHTNDomain();
const plan = await planner.planBaseConstruction('medium', {
    wood: 2000,
    stone: 1000,
    metal: 300
});

console.log(`Generated plan with ${plan.steps.length} steps`);
console.log(`Total cost: ${plan.totalCost.wood} wood, ${plan.totalCost.stone} stone`);
```

### 2. WebAssembly Performance Layer

#### Rust Spatial Core Architecture
```
spatial-core.rs
├── FastAStar (Optimized A* pathfinding)
├── JumpPointSearch (Accelerated pathfinding)
├── SparseVoxelOctree (Ultra-fast spatial queries)
├── Point3D (3D coordinate representation)
└── Grid3D (3D grid operations)
```

#### Build System
```
build.js
├── Rust compilation with wasm-pack
├── JavaScript wrapper generation
├── Module optimization
└── Output management
```

#### Performance Optimizations
- **Link Time Optimization (LTO)**: Enabled for maximum performance
- **Panic Strategy**: `abort` for minimal binary size
- **Optimization Level**: `3` for release builds
- **Code Generation**: Optimized for speed over size

#### Usage Example
```javascript
// JavaScript fallback
import { AStar, Vector3 } from './src/ai/utility/SpatialAlgorithms.js';

// WebAssembly acceleration (when available)
try {
    const WASMSpatialCore = await import('./public/wasm/WASMSpatialCore.js');
    const wasmCore = new WASMSpatialCore.default();
    const path = wasmCore.findPath(start, goal, gridSize);
} catch (error) {
    // Fallback to JavaScript implementation
    const jsAStar = new AStar(gridSize);
    const path = jsAStar.findPath(start, goal);
}
```

### 3. Parallel Processing System

#### Worker Pool Architecture
```
AIWorkerPool
├── Worker Management (Creation, allocation, termination)
├── Task Queue (Priority-based scheduling)
├── Load Balancing (Round-robin distribution)
└── Error Handling (Graceful degradation)
```

#### Parallel Executors
- **ParallelPathfinding**: Multi-threaded pathfinding operations
- **ParallelUtilityEvaluation**: Concurrent utility scoring
- **ParallelHTNPlanning**: Parallel plan generation
- **ParallelConstraintSolving**: Distributed constraint satisfaction

#### Usage Example
```javascript
import { AIWorkerPool, ParallelPathfinding } from './src/ai/workers/AIWorkerPool.js';

const pool = new AIWorkerPool(4); // 4 worker threads
await pool.initialize();

const parallelPathfinding = new ParallelPathfinding(pool);
const paths = await parallelPathfinding.findMultiplePaths(pathRequests);

pool.terminate(); // Cleanup
```

### 4. Constraint Satisfaction System

#### CSP Architecture
```
ConstraintSolver
├── Constraint (Individual rules)
├── CSP (Problem definition)
├── Variable (Decision variables)
└── RustBuildingConstraintSolver (Domain-specific implementation)
```

#### Constraint Types
1. **AdjacencyConstraint**: Building placement rules
2. **SupportConstraint**: Structural integrity requirements
3. **ResourceLimitConstraint**: Material availability limits
4. **DefenseCoverageConstraint**: Security requirements
5. **AccessibilityConstraint**: Pathfinding requirements
6. **FoundationConstraint**: Foundation placement rules

#### Solving Algorithms
- **Backtracking Search**: Systematic exploration of solution space
- **Most Restrictive Variable (MRV)**: Variable ordering heuristic
- **Least Constraining Value (LCV)**: Value ordering heuristic
- **Forward Checking**: Constraint propagation
- **Arc Consistency**: Constraint network simplification

#### Usage Example
```javascript
import { RustBuildingConstraintSolver } from './src/ai/constraints/ConstraintSolver.js';

const solver = new RustBuildingConstraintSolver();
solver.setupBuildingProblem(buildings, positions, resources);

const solution = await solver.solve(5000); // 5 second timeout
if (solution.isComplete) {
    console.log(`Solution found with ${solution.satisfiedConstraints}/${solution.totalConstraints} constraints satisfied`);
}
```

## Integration Patterns

### HTN + Constraint Satisfaction
```javascript
// 1. Generate high-level plan with HTN
const plan = await htnPlanner.planBaseConstruction(baseType, resources);

// 2. Convert plan to constraint problem
const buildings = plan.steps.map(step => ({
    type: step.operator.name,
    requirements: step.operator.preconditions
}));

// 3. Solve placement constraints
solver.setupBuildingProblem(buildings, availablePositions, resources);
const placement = await solver.solve();

// 4. Execute validated plan
if (placement.isComplete) {
    await executePlan(plan, placement.solution);
}
```

### WebAssembly + Parallel Processing
```javascript
// Parallel execution with WASM acceleration
const tasks = pathRequests.map(req => ({
    type: 'pathfinding',
    data: req,
    useWASM: true // Enable WebAssembly acceleration
}));

const results = await workerPool.executeParallel(tasks);
```

### Behavior Trees + HTN Integration
```javascript
// Convert HTN plan to behavior tree sequence
const behaviorSequence = plan.steps.map(step => {
    switch (step.operator.name) {
        case 'place_foundation':
            return new PlaceFoundationAction(step.parameters);
        case 'place_wall':
            return new PlaceWallAction(step.parameters);
        case 'place_defense':
            return new PlaceDefenseAction(step.parameters);
        default:
            return new GenericBuildAction(step);
    }
});

const behaviorTree = new SequenceNode(behaviorSequence);
```

## Performance Optimization Guidelines

### WebAssembly Best Practices
1. **Memory Management**: Use efficient allocation patterns
2. **Data Marshaling**: Minimize JavaScript ↔ WASM data transfers
3. **Batch Operations**: Process multiple items in single WASM calls
4. **Error Handling**: Implement graceful fallback to JavaScript

### Parallel Processing Best Practices
1. **Task Granularity**: Balance task size vs. overhead
2. **Load Balancing**: Distribute work evenly across workers
3. **Memory Usage**: Monitor worker memory consumption
4. **Communication**: Minimize message passing overhead

### Constraint Solving Optimization
1. **Variable Ordering**: Use domain-specific heuristics
2. **Constraint Propagation**: Implement early failure detection
3. **Search Pruning**: Eliminate infeasible branches early
4. **Incremental Solving**: Reuse previous solutions when possible

## Error Handling and Debugging

### Debugging Tools
1. **HTN Plan Visualization**: Step-by-step plan inspection
2. **Constraint Violation Reports**: Detailed failure analysis
3. **Performance Profiling**: Component-level timing analysis
4. **Worker Pool Monitoring**: Thread utilization tracking

### Common Issues and Solutions

**HTN Planning Failures**
```javascript
// Check preconditions and resource availability
if (!plan || plan.steps.length === 0) {
    console.error('HTN planning failed - check resource constraints');
    // Fallback to simpler planning approach
}
```

**WebAssembly Loading Issues**
```javascript
// Graceful fallback to JavaScript
try {
    const wasmModule = await import('./public/wasm/WASMSpatialCore.js');
    return new wasmModule.default();
} catch (error) {
    console.warn('WASM not available, using JavaScript fallback');
    return new JavaScriptSpatialCore();
}
```

**Worker Pool Failures**
```javascript
// Handle worker initialization failures
if (!workerPool.initialized) {
    console.warn('Worker pool failed to initialize, running sequentially');
    return await executeSequentially(tasks);
}
```

## Testing and Validation

### Unit Testing
- Individual component functionality
- Algorithm correctness verification
- Performance regression detection

### Integration Testing
- Cross-component interaction validation
- End-to-end workflow testing
- Real-world scenario simulation

### Performance Testing
- Benchmark comparison (JavaScript vs WASM)
- Parallel vs sequential execution analysis
- Memory usage profiling
- Scalability testing

## Deployment Considerations

### Browser Compatibility
- WebAssembly support required
- Web Workers support required
- ES6 modules support required
- Minimum browser versions: Chrome 69+, Firefox 62+, Safari 14+

### Server Requirements
- Node.js 18+ for development builds
- Rust toolchain for WebAssembly compilation
- wasm-pack for build automation

### Production Optimizations
- WASM module preloading
- Worker pool pre-initialization
- Constraint problem caching
- Plan template reuse

## Future Extensions

### Phase 4 Preparation
- Machine learning integration points
- Neural network acceleration hooks
- Distributed computing interfaces
- Real-time adaptation mechanisms

### Performance Enhancements
- SIMD instruction utilization
- GPU compute shader integration
- Memory pool optimization
- Network-distributed processing

---

This architecture guide provides the foundation for understanding and extending the Phase 3 implementation. For specific implementation details, refer to the individual component source files and the comprehensive test suites.
