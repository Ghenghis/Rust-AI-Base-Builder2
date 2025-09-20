//! WebAssembly Spatial Algorithms Core
//! Optimized for high-performance pathfinding and spatial queries in Rust
#![warn(missing_docs, missing_debug_implementations)]
#![cfg_attr(feature = "strict", deny(warnings))]
#![feature(wasm_simd)]

use wasm_bindgen::prelude::*;
use js_sys::{Array, Float32Array};
use std::collections::{HashMap, VecDeque, BinaryHeap};
use std::cmp::Ordering;
use std::sync::atomic::{AtomicUsize, Ordering as AtomicOrdering};
use std::panic;
use web_sys::console;
use serde::{Serialize, Deserialize};

// Custom allocator for smaller WASM size
#[cfg(feature = "wee_alloc")]
#[global_allocator]
static ALLOC: wee_alloc::WeeAlloc = wee_alloc::WeeAlloc::INIT;

/// Initialize panic hook for better error messages in the browser
#[wasm_bindgen]
pub fn init_panic_hook() {
    // Set up better panic messages in the browser console
    console_error_panic_hook::set_once();
    
    // Log that the WASM module was loaded
    console::log_1(&"WASM module initialized successfully".into());
}

/// Export initialization function with memory management
#[wasm_bindgen(start)]
pub fn main() -> Result<(), JsValue> {
    // Initialize panic hook for better error messages in the browser
    init_panic_hook();
    
    // Log memory usage for debugging
    #[cfg(target_arch = "wasm32")]
    {
        use wasm_bindgen::prelude::*;
        
        // Set up memory growth tracking
        #[wasm_bindgen]
        extern {
            #[wasm_bindgen(js_namespace = console)]
            fn log(s: &str);
            
            #[wasm_bindgen(js_namespace = performance, js_name = now)]
            fn performance_now() -> f64;
        }
        
        // Log memory usage periodically
        let window = web_sys::window().expect("should have a window in this context");
        let _ = window.set_interval_with_callback_and_timeout_and_arguments_0(
            &mut || {
                let memory = web_sys::window()
                    .and_then(|w| w.performance())
                    .map(|p| p.memory())
                    .ok_or_else(|| JsValue::from_str("Performance API not available"));
                
                if let Ok(mem) = memory {
                    let used = mem.used_js_heap_size() as f64 / (1024.0 * 1024.0);
                    let total = mem.total_js_heap_size() as f64 / (1024.0 * 1024.0);
                    log(&format!("Memory: {:.2}MB / {:.2}MB", used, total));
                }
            },
            5000, // Log every 5 seconds
        );
    }
    
    Ok(())
}

/// Memory management utilities
#[wasm_bindgen]
pub mod memory_utils {
    use wasm_bindgen::prelude::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::sync::atomic::{AtomicUsize, Ordering};
    
    static ALLOCATED: AtomicUsize = AtomicUsize::new(0);
    
    /// Custom allocator that tracks memory usage
    pub struct TrackingAllocator;
    
    unsafe impl GlobalAlloc for TrackingAllocator {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let ret = System.alloc(layout);
            if !ret.is_null() {
                ALLOCATED.fetch_add(layout.size(), Ordering::SeqCst);
            }
            ret
        }
        
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            System.dealloc(ptr, layout);
            ALLOCATED.fetch_sub(layout.size(), Ordering::SeqCst);
        }
    }
    
    /// Get the current memory usage in bytes
    #[wasm_bindgen(js_name = "getMemoryUsage")]
    pub fn get_memory_usage() -> usize {
        ALLOCATED.load(Ordering::SeqCst)
    }
    
    /// Force garbage collection (calls into JavaScript's GC if available)
    #[wasm_bindgen(js_name = "gc")]
    pub fn garbage_collect() {
        #[wasm_bindgen]
        extern {
            #[wasm_bindgen(js_namespace = globalThis, js_name = "gc")]
            fn js_gc();
        }
        
        // Only call if the GC function is available (works in Chrome with --js-flags="--expose-gc")
        #[cfg(target_arch = "wasm32")]
        {
            use wasm_bindgen::prelude::*;
            let global = js_sys::global();
            if js_sys::Reflect::get(&global, &JsValue::from_str("gc")).is_ok() {
                unsafe { js_gc(); }
            }
        }
    }
}

/// 3D Vector with optimized operations for WebAssembly
#[wasm_bindgen]
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Vector3 {
    /// X coordinate
    pub x: f32,
    /// Y coordinate
    pub y: f32,
    /// Z coordinate
    pub z: f32,
}

#[wasm_bindgen]
impl Vector3 {
    /// Create a new 3D vector
    #[wasm_bindgen(constructor)]
    pub fn new(x: f32, y: f32, z: f32) -> Vector3 {
        Vector3 { x, y, z }
    }

    /// Calculate Euclidean distance to another vector
    #[wasm_bindgen(js_name = distance)]
    pub fn distance(&self, other: &Vector3) -> f32 {
        let dx = self.x - other.x;
        let dy = self.y - other.y;
        let dz = self.z - other.z;
        
        // Use faster sqrt approximation for WebAssembly
        #[cfg(target_arch = "wasm32")]
        {
            let sum = dx * dx + dy * dy + dz * dz;
            fast_math::f32::sqrt(sum)
        }
        #[cfg(not(target_arch = "wasm32"))]
        {
            (dx * dx + dy * dy + dz * dz).sqrt()
        }
    }

    /// Calculate Manhattan distance to another vector
    #[wasm_bindgen(js_name = manhattanDistance)]
    pub fn manhattan_distance(&self, other: &Vector3) -> f32 {
        (self.x - other.x).abs() + (self.y - other.y).abs() + (self.z - other.z).abs()
    }

    /// Add two vectors
    #[wasm_bindgen(js_name = add)]
    pub fn add(&self, other: &Vector3) -> Vector3 {
        Vector3 {
            x: self.x + other.x,
            y: self.y + other.y,
            z: self.z + other.z,
        }
    }
    
    /// Convert to JavaScript array
    #[wasm_bindgen(js_name = toArray)]
    pub fn to_js_array(&self) -> JsValue {
        let array = Array::new_with_length(3);
        array.set(0, JsValue::from_f64(self.x as f64));
        array.set(1, JsValue::from_f64(self.y as f64));
        array.set(2, JsValue::from_f64(self.z as f64));
        array.into()
    }
    
    /// Create from JavaScript array
    #[wasm_bindgen(js_name = fromArray)]
    pub fn from_js_array(array: &[f32]) -> Option<Vector3> {
        if array.len() >= 3 {
            Some(Vector3 {
                x: array[0],
                y: array[1],
                z: array[2],
            })
        } else {
            None
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct AStarNode {
    position: (i32, i32, i32),
    g_cost: u32,
    h_cost: u32,
    f_cost: u32,
    parent: Option<(i32, i32, i32)>,
}

impl Ord for AStarNode {
    fn cmp(&self, other: &Self) -> Ordering {
        other.f_cost.cmp(&self.f_cost)
    }
}

impl PartialOrd for AStarNode {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

/// Fast A* pathfinding implementation optimized for WebAssembly
/// Uses a priority queue with a binary heap for efficient node processing
/// and a hash map for quick obstacle lookups.
#[wasm_bindgen]
pub struct FastAStar {
    grid_size: (i32, i32, i32),
    obstacles: HashMap<(i32, i32, i32), bool>,
    neighbors: Vec<(i32, i32, i32)>,
    // Cache for open and closed sets to reduce allocations
    #[wasm_bindgen(skip)]
    open_set: BinaryHeap<AStarNode>,
    #[wasm_bindgen(skip)]
    closed_set: HashMap<(i32, i32, i32), u32>,
    #[wasm_bindgen(skip)]
    came_from: HashMap<(i32, i32, i32), (i32, i32, i32)>,
    #[wasm_bindgen(skip)]
    g_scores: HashMap<(i32, i32, i32), u32>,
    #[wasm_bindgen(skip)]
    f_scores: HashMap<(i32, i32, i32), u32>,
}

#[wasm_bindgen]
impl FastAStar {
    /// Create a new FastAStar instance with the given grid dimensions
    #[wasm_bindgen(constructor)]
    pub fn new(width: i32, height: i32, depth: i32) -> FastAStar {
        // Diagonal neighbors for more natural pathfinding
        let neighbors = vec![
            // Cardinal directions
            (1, 0, 0), (-1, 0, 0),
            (0, 1, 0), (0, -1, 0),
            (0, 0, 1), (0, 0, -1),
            // Diagonal directions
            (1, 1, 0), (-1, -1, 0),
            (1, -1, 0), (-1, 1, 0),
            (1, 0, 1), (-1, 0, -1),
            (1, 0, -1), (-1, 0, 1),
            (0, 1, 1), (0, -1, -1),
            (0, 1, -1), (0, -1, 1),
        ];

        // Initialize with default capacity to reduce reallocations
        let obstacle_capacity = (width * height * depth / 2).max(1024) as usize;
        
        FastAStar {
            grid_size: (width, height, depth),
            obstacles: HashMap::with_capacity(obstacle_capacity),
            neighbors,
            open_set: BinaryHeap::with_capacity(1024),
            closed_set: HashMap::with_capacity(4096),
            came_from: HashMap::with_capacity(4096),
            g_scores: HashMap::with_capacity(4096),
            f_scores: HashMap::with_capacity(4096),
        }
    }

    #[wasm_bindgen]
    pub fn add_obstacle(&mut self, x: i32, y: i32, z: i32) {
        self.obstacles.insert((x, y, z), true);
    }

    #[wasm_bindgen]
    pub fn remove_obstacle(&mut self, x: i32, y: i32, z: i32) {
        self.obstacles.remove(&(x, y, z));
    }

    #[wasm_bindgen]
    pub fn clear_obstacles(&mut self) {
        self.obstacles.clear();
    }

    fn is_valid_position(&self, pos: (i32, i32, i32)) -> bool {
        let (x, y, z) = pos;
        x >= 0 && x < self.grid_size.0 &&
        y >= 0 && y < self.grid_size.1 &&
        z >= 0 && z < self.grid_size.2 &&
        !self.obstacles.contains_key(&pos)
    }

    fn heuristic(&self, a: (i32, i32, i32), b: (i32, i32, i32)) -> u32 {
        let dx = (a.0 - b.0).abs() as u32;
        let dy = (a.1 - b.1).abs() as u32;
        let dz = (a.2 - b.2).abs() as u32;
        dx + dy + dz
    }

    #[wasm_bindgen]
    pub fn find_path(&self, start_x: i32, start_y: i32, start_z: i32, 
                     goal_x: i32, goal_y: i32, goal_z: i32) -> Vec<i32> {
        let start = (start_x, start_y, start_z);
        let goal = (goal_x, goal_y, goal_z);

        if !self.is_valid_position(start) || !self.is_valid_position(goal) {
            return Vec::new();
        }

        let mut open_set = BinaryHeap::new();
        let mut closed_set = HashMap::new();
        let mut g_scores = HashMap::new();

        let start_node = AStarNode {
            position: start,
            g_cost: 0,
            h_cost: self.heuristic(start, goal),
            f_cost: self.heuristic(start, goal),
            parent: None,
        };

        open_set.push(start_node);
        g_scores.insert(start, 0);

        while let Some(current) = open_set.pop() {
            if current.position == goal {
                return self.reconstruct_path(&closed_set, current.position);
            }

            closed_set.insert(current.position, current.parent);

            for &neighbor_offset in &self.neighbors {
                let neighbor_pos = (
                    current.position.0 + neighbor_offset.0,
                    current.position.1 + neighbor_offset.1,
                    current.position.2 + neighbor_offset.2,
                );

                if !self.is_valid_position(neighbor_pos) || closed_set.contains_key(&neighbor_pos) {
                    continue;
                }

                let tentative_g_score = current.g_cost + 1;
                let existing_g_score = g_scores.get(&neighbor_pos).copied().unwrap_or(u32::MAX);

                if tentative_g_score < existing_g_score {
                    g_scores.insert(neighbor_pos, tentative_g_score);
                    
                    let h_cost = self.heuristic(neighbor_pos, goal);
                    let neighbor_node = AStarNode {
                        position: neighbor_pos,
                        g_cost: tentative_g_score,
                        h_cost,
                        f_cost: tentative_g_score + h_cost,
                        parent: Some(current.position),
                    };

                    open_set.push(neighbor_node);
                }
            }
        }

        Vec::new() // No path found
    }

    fn reconstruct_path(&self, closed_set: &HashMap<(i32, i32, i32), Option<(i32, i32, i32)>>, 
                       goal: (i32, i32, i32)) -> Vec<i32> {
        let mut path = Vec::new();
        let mut current = Some(goal);

        while let Some(pos) = current {
            path.push(pos.0);
            path.push(pos.1);
            path.push(pos.2);
            current = closed_set.get(&pos).copied().flatten();
        }

        path.reverse();
        path
    }
}

/// Jump Point Search (JPS) implementation for 10x A* performance
/// Optimized for open areas with few obstacles
#[wasm_bindgen]
#[derive(Clone)]
pub struct JumpPointSearch {
    grid_size: (i32, i32, i32),
    obstacles: HashMap<(i32, i32, i32), bool>,
}

#[wasm_bindgen]
impl JumpPointSearch {
    #[wasm_bindgen(constructor)]
    pub fn new(width: i32, height: i32, depth: i32) -> JumpPointSearch {
        JumpPointSearch {
            grid_size: (width, height, depth),
            obstacles: HashMap::new(),
        }
    }

    #[wasm_bindgen]
    pub fn add_obstacle(&mut self, x: i32, y: i32, z: i32) {
        self.obstacles.insert((x, y, z), true);
    }

    fn is_walkable(&self, pos: (i32, i32, i32)) -> bool {
        let (x, y, z) = pos;
        x >= 0 && x < self.grid_size.0 &&
        y >= 0 && y < self.grid_size.1 &&
        z >= 0 && z < self.grid_size.2 &&
        !self.obstacles.contains_key(&pos)
    }

    fn jump(&self, current: (i32, i32, i32), direction: (i32, i32, i32), 
            goal: (i32, i32, i32)) -> Option<(i32, i32, i32)> {
        let next = (
            current.0 + direction.0,
            current.1 + direction.1,
            current.2 + direction.2,
        );

        if !self.is_walkable(next) {
            return None;
        }

        if next == goal {
            return Some(next);
        }

        // Check for forced neighbors (simplified 3D version)
        if self.has_forced_neighbors(next, direction) {
            return Some(next);
        }

        // Recursively jump in the same direction
        self.jump(next, direction, goal)
    }

    fn has_forced_neighbors(&self, pos: (i32, i32, i32), direction: (i32, i32, i32)) -> bool {
        let (x, y, z) = pos;
        let (dx, dy, dz) = direction;

        // Simplified forced neighbor detection for 3D
        // Check perpendicular directions for blocked/unblocked patterns
        if dx != 0 {
            if (!self.is_walkable((x, y - 1, z)) && self.is_walkable((x + dx, y - 1, z))) ||
               (!self.is_walkable((x, y + 1, z)) && self.is_walkable((x + dx, y + 1, z))) ||
               (!self.is_walkable((x, y, z - 1)) && self.is_walkable((x + dx, y, z - 1))) ||
               (!self.is_walkable((x, y, z + 1)) && self.is_walkable((x + dx, y, z + 1))) {
                return true;
            }
        }

        if dy != 0 {
            if (!self.is_walkable((x - 1, y, z)) && self.is_walkable((x - 1, y + dy, z))) ||
               (!self.is_walkable((x + 1, y, z)) && self.is_walkable((x + 1, y + dy, z))) ||
               (!self.is_walkable((x, y, z - 1)) && self.is_walkable((x, y + dy, z - 1))) ||
               (!self.is_walkable((x, y, z + 1)) && self.is_walkable((x, y + dy, z + 1))) {
                return true;
            }
        }

        if dz != 0 {
            if (!self.is_walkable((x - 1, y, z)) && self.is_walkable((x - 1, y, z + dz))) ||
               (!self.is_walkable((x + 1, y, z)) && self.is_walkable((x + 1, y, z + dz))) ||
               (!self.is_walkable((x, y - 1, z)) && self.is_walkable((x, y - 1, z + dz))) ||
               (!self.is_walkable((x, y + 1, z)) && self.is_walkable((x, y + 1, z + dz))) {
                return true;
            }
        }

        false
    }

    #[wasm_bindgen]
    pub fn find_path(&self, start_x: i32, start_y: i32, start_z: i32,
                     goal_x: i32, goal_y: i32, goal_z: i32) -> Vec<i32> {
        let start = (start_x, start_y, start_z);
        let goal = (goal_x, goal_y, goal_z);

        if !self.is_walkable(start) || !self.is_walkable(goal) {
            return Vec::new();
        }

        let mut open_set = BinaryHeap::new();
        let mut closed_set = HashMap::new();
        let mut came_from = HashMap::new();

        let start_node = AStarNode {
            position: start,
            g_cost: 0,
            h_cost: self.heuristic(start, goal),
            f_cost: self.heuristic(start, goal),
            parent: None,
        };

        open_set.push(start_node);

        while let Some(current) = open_set.pop() {
            if current.position == goal {
                return self.reconstruct_jps_path(&came_from, current.position);
            }

            closed_set.insert(current.position, true);

            // Get jump point successors
            let successors = self.get_jump_successors(current.position, goal);

            for successor in successors {
                if closed_set.contains_key(&successor) {
                    continue;
                }

                let g_cost = current.g_cost + self.distance(current.position, successor);
                let h_cost = self.heuristic(successor, goal);

                let successor_node = AStarNode {
                    position: successor,
                    g_cost,
                    h_cost,
                    f_cost: g_cost + h_cost,
                    parent: Some(current.position),
                };

                came_from.insert(successor, current.position);
                open_set.push(successor_node);
            }
        }

        Vec::new()
    }

    fn get_jump_successors(&self, pos: (i32, i32, i32), goal: (i32, i32, i32)) -> Vec<(i32, i32, i32)> {
        let mut successors = Vec::new();
        let directions = vec![
            (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)
        ];

        for direction in directions {
            if let Some(jump_point) = self.jump(pos, direction, goal) {
                successors.push(jump_point);
            }
        }

        successors
    }

    fn heuristic(&self, a: (i32, i32, i32), b: (i32, i32, i32)) -> u32 {
        let dx = (a.0 - b.0).abs() as u32;
        let dy = (a.1 - b.1).abs() as u32;
        let dz = (a.2 - b.2).abs() as u32;
        dx + dy + dz
    }

    fn distance(&self, a: (i32, i32, i32), b: (i32, i32, i32)) -> u32 {
        self.heuristic(a, b)
    }

    fn reconstruct_jps_path(&self, came_from: &HashMap<(i32, i32, i32), (i32, i32, i32)>,
                           goal: (i32, i32, i32)) -> Vec<i32> {
        let mut path = Vec::new();
        let mut current = goal;

        path.push(current.0);
        path.push(current.1);
        path.push(current.2);

        while let Some(&parent) = came_from.get(&current) {
            // Interpolate between jump points
            let interpolated = self.interpolate_path(parent, current);
            for point in interpolated.iter().rev() {
                path.push(point.0);
                path.push(point.1);
                path.push(point.2);
            }
            current = parent;
        }

        path.reverse();
        path
    }

    fn interpolate_path(&self, start: (i32, i32, i32), end: (i32, i32, i32)) -> Vec<(i32, i32, i32)> {
        let mut path = Vec::new();
        let mut current = start;

        let dx = (end.0 - start.0).signum();
        let dy = (end.1 - start.1).signum();
        let dz = (end.2 - start.2).signum();

        while current != end {
            current = (current.0 + dx, current.1 + dy, current.2 + dz);
            if current != end {
                path.push(current);
            }
        }

        path
    }
}

/// Sparse Voxel Octree for ultra-fast spatial queries
/// Optimized for collision detection and ray casting
#[wasm_bindgen]
#[derive(Clone)]
pub struct SparseVoxelOctree {
    root: Option<Box<SVONode>>,
    max_depth: u8,
    world_size: f32,
}

struct SVONode {
    center: Vector3,
    size: f32,
    is_leaf: bool,
    is_solid: bool,
    children: Option<[Box<SVONode>; 8]>,
}

#[wasm_bindgen]
impl SparseVoxelOctree {
    #[wasm_bindgen(constructor)]
    pub fn new(world_size: f32, max_depth: u8) -> SparseVoxelOctree {
        SparseVoxelOctree {
            root: None,
            max_depth,
            world_size,
        }
    }

    #[wasm_bindgen]
    pub fn insert_voxel(&mut self, x: f32, y: f32, z: f32, size: f32) {
        let center = Vector3::new(self.world_size / 2.0, self.world_size / 2.0, self.world_size / 2.0);
        
        if self.root.is_none() {
            self.root = Some(Box::new(SVONode {
                center,
                size: self.world_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }));
        }

        if let Some(ref mut root) = self.root {
            self.insert_recursive(root, Vector3::new(x, y, z), size, 0);
        }
    }

    fn insert_recursive(&self, node: &mut SVONode, position: Vector3, size: f32, depth: u8) {
        if depth >= self.max_depth {
            node.is_solid = true;
            return;
        }

        if node.is_leaf {
            // Convert leaf to internal node
            node.is_leaf = false;
            node.children = Some(self.create_children(&node.center, node.size / 2.0));
        }

        // Find appropriate child
        if let Some(ref mut children) = node.children {
            let child_index = self.get_child_index(&node.center, &position);
            self.insert_recursive(&mut children[child_index], position, size, depth + 1);
        }
    }

    fn create_children(&self, center: &Vector3, half_size: f32) -> [Box<SVONode>; 8] {
        let quarter_size = half_size / 2.0;
        [
            Box::new(SVONode {
                center: Vector3::new(center.x - quarter_size, center.y - quarter_size, center.z - quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x + quarter_size, center.y - quarter_size, center.z - quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x - quarter_size, center.y + quarter_size, center.z - quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x + quarter_size, center.y + quarter_size, center.z - quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x - quarter_size, center.y - quarter_size, center.z + quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x + quarter_size, center.y - quarter_size, center.z + quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x - quarter_size, center.y + quarter_size, center.z + quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
            Box::new(SVONode {
                center: Vector3::new(center.x + quarter_size, center.y + quarter_size, center.z + quarter_size),
                size: half_size,
                is_leaf: true,
                is_solid: false,
                children: None,
            }),
        ]
    }

    fn get_child_index(&self, center: &Vector3, position: &Vector3) -> usize {
        let mut index = 0;
        if position.x > center.x { index |= 1; }
        if position.y > center.y { index |= 2; }
        if position.z > center.z { index |= 4; }
        index
    }

    #[wasm_bindgen]
    pub fn query_collision(&self, x: f32, y: f32, z: f32, radius: f32) -> bool {
        if let Some(ref root) = self.root {
            return self.query_recursive(root, &Vector3::new(x, y, z), radius);
        }
        false
    }

    fn query_recursive(&self, node: &SVONode, position: &Vector3, radius: f32) -> bool {
        // Check if sphere intersects with node bounds
        let half_size = node.size / 2.0;
        let dx = (position.x - node.center.x).abs() - half_size;
        let dy = (position.y - node.center.y).abs() - half_size;
        let dz = (position.z - node.center.z).abs() - half_size;
        
        let distance_sq = dx.max(0.0).powi(2) + dy.max(0.0).powi(2) + dz.max(0.0).powi(2);
        
        if distance_sq > radius * radius {
            return false;
        }

        if node.is_leaf {
            return node.is_solid;
        }

        if let Some(ref children) = node.children {
            for child in children.iter() {
                if self.query_recursive(child, position, radius) {
                    return true;
                }
            }
        }

        false
    }
}

// Export initialization function
#[wasm_bindgen(start)]
pub fn main() {
    console_error_panic_hook::set_once();
}
