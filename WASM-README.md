# Rust Base Builder - WebAssembly Module

This directory contains the WebAssembly (WASM) implementation of the spatial algorithms used in the Rust Base Builder project. The WASM module provides high-performance pathfinding and spatial query capabilities that can be used in web browsers.

## Features

- **Fast A***: Optimized pathfinding algorithm with support for 3D grids
- **Jump Point Search (JPS)**: Advanced pathfinding that's up to 10x faster than A* for open areas
- **Sparse Voxel Octree**: Ultra-fast spatial queries for collision detection
- **Vector Math**: Optimized 3D vector operations
- **Memory Efficient**: Uses WebAssembly's linear memory and custom allocators

## Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Rust (will be installed automatically if not present)
- wasm-pack (will be installed automatically if not present)

## Installation

1. **Install Dependencies**

   Run the build script to install all necessary dependencies:

   ```bash
   node build-wasm.js
   ```

   This will:
   - Install Rust and the WebAssembly target if not present
   - Install wasm-pack and wasm-opt
   - Build the WASM module with optimizations

2. **Build the Project**

   The build process is handled automatically by the build script. The output will be placed in:
   ```
   public/wasm/
   ```

## Usage

### In the Browser

```javascript
// Import the WASM module
import init, { Vector3, FastAStar } from './wasm/spatial_core.js';

async function main() {
  // Initialize the WASM module
  await init();
  
  // Create a new A* pathfinder (width, height, depth)
  const astar = new FastAStar(100, 100, 10);
  
  // Add some obstacles
  astar.add_obstacle(5, 5, 0);
  astar.add_obstacle(5, 6, 0);
  
  // Find a path from (0,0,0) to (10,10,0)
  const path = astar.find_path(0, 0, 0, 10, 10, 0);
  
  // The path is returned as a flat array of coordinates [x1,y1,z1, x2,y2,z2, ...]
  console.log('Path:', path);
  
  // Create vectors
  const v1 = new Vector3(1, 2, 3);
  const v2 = new Vector3(4, 5, 6);
  
  // Perform vector operations
  const distance = v1.distance(v2);
  console.log('Distance:', distance);
}

main().catch(console.error);
```

### API Reference

#### Vector3

A 3D vector with common operations.

```javascript
const v = new Vector3(x, y, z);

// Methods
v.distance(otherVector)     // Euclidean distance to another vector
v.manhattanDistance(other)  // Manhattan distance to another vector
v.add(other)                // Add another vector
v.toArray()                 // Convert to JavaScript array [x,y,z]
Vector3.fromArray([x,y,z])  // Create from JavaScript array
```

#### FastAStar

Optimized A* pathfinding implementation.

```javascript
const astar = new FastAStar(width, height, depth);

// Methods
astar.add_obstacle(x, y, z)     // Add an obstacle at (x,y,z)
astar.remove_obstacle(x, y, z)  // Remove an obstacle
astar.clear_obstacles()         // Remove all obstacles
astar.find_path(startX, startY, startZ, endX, endY, endZ)  // Find a path
```

#### JumpPointSearch

Jump Point Search for faster pathfinding in open areas.

```javascript
const jps = new JumpPointSearch(width, height, depth);
// Similar API to FastAStar
```

## Performance Tips

1. **Reuse Instances**: Create pathfinder instances once and reuse them.
2. **Batch Updates**: Add/remove multiple obstacles at once when possible.
3. **Use Appropriate Algorithm**:
   - Use `FastAStar` for general-purpose pathfinding
   - Use `JumpPointSearch` for open areas with few obstacles
4. **Memory Management**: Call `memory_utils.gc()` periodically if you create many temporary objects.

## Building for Production

For production builds, make sure to:

1. Enable optimizations in your bundler (e.g., webpack, rollup, vite)
2. Use the `--release` flag if building manually with wasm-pack
3. Consider using `wasm-opt` for additional size and performance improvements

## Troubleshooting

### Build Issues

- **Rust not found**: The build script will attempt to install Rust automatically, but you may need to restart your terminal or add Rust to your PATH.
- **wasm-pack not found**: The build script will install wasm-pack, but you may need to add `~/.cargo/bin` to your PATH.
- **Windows-specific issues**: On Windows, you may need to run the build script in an administrator terminal if you encounter permission errors.

### Runtime Issues

- **Memory errors**: If you encounter out-of-memory errors, try reducing the grid size or using a more memory-efficient algorithm.
- **Performance issues**: For large grids, consider using spatial partitioning or hierarchical pathfinding.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
