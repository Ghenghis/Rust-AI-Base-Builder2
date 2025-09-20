/**
 * Complete HTN Operators and Methods for Rust Base Building
 * Phase 3: Full implementation of all operators and methods
 */

// Operator Categories
export const OperatorCategories = {
    FOUNDATION: 'foundation',
    STRUCTURE: 'structure',
    DEFENSE: 'defense',
    UTILITY: 'utility',
    OPTIMIZATION: 'optimization'
};

// Resource costs for different materials
export const MaterialCosts = {
    twig: { wood: 10 },
    wood: { wood: 50 },
    stone: { stone: 100, wood: 25 },
    metal: { metal_frags: 150, wood: 25 },
    armored: { hq_metal: 200, metal_frags: 100 }
};

// Primitive Operators - All basic building actions
export const PrimitiveOperators = {
    // Foundation operators
    place_foundation: {
        name: 'place_foundation',
        category: OperatorCategories.FOUNDATION,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 100 },
            'site_prepared'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -100 },
            'foundation_placed',
            { type: 'structure_count', structure: 'foundation', change: 1 }
        ],
        cost: 1,
        duration: 5, // seconds
        action: async (position) => {
            console.log(`Placing foundation at position ${position}`);
            return { success: true, position };
        }
    },
    
    place_triangle_foundation: {
        name: 'place_triangle_foundation',
        category: OperatorCategories.FOUNDATION,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 75 },
            'site_prepared'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -75 },
            'foundation_placed',
            { type: 'structure_count', structure: 'triangle_foundation', change: 1 }
        ],
        cost: 0.8,
        duration: 4,
        action: async (position) => {
            console.log(`Placing triangle foundation at position ${position}`);
            return { success: true, position };
        }
    },
    
    // Wall operators
    place_wall: {
        name: 'place_wall',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 50 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -50 },
            'wall_placed',
            { type: 'structure_count', structure: 'wall', change: 1 }
        ],
        cost: 0.5,
        duration: 3,
        action: async (position, side) => {
            console.log(`Placing wall at ${position} on ${side} side`);
            return { success: true, position, side };
        }
    },
    
    place_half_wall: {
        name: 'place_half_wall',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 25 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -25 },
            'half_wall_placed',
            { type: 'structure_count', structure: 'half_wall', change: 1 }
        ],
        cost: 0.3,
        duration: 2,
        action: async (position, side) => {
            console.log(`Placing half wall at ${position} on ${side} side`);
            return { success: true, position, side };
        }
    },
    
    place_doorway: {
        name: 'place_doorway',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 40 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -40 },
            'doorway_placed',
            { type: 'structure_count', structure: 'doorway', change: 1 }
        ],
        cost: 0.4,
        duration: 3,
        action: async (position, side) => {
            console.log(`Placing doorway at ${position} on ${side} side`);
            return { success: true, position, side };
        }
    },
    
    place_door: {
        name: 'place_door',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 30 },
            'doorway_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -30 },
            'door_placed',
            { type: 'structure_count', structure: 'door', change: 1 }
        ],
        cost: 0.3,
        duration: 2,
        action: async (position) => {
            console.log(`Installing door at ${position}`);
            return { success: true, position };
        }
    },
    
    place_window: {
        name: 'place_window',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 40 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -40 },
            'window_placed',
            { type: 'structure_count', structure: 'window', change: 1 }
        ],
        cost: 0.4,
        duration: 3,
        action: async (position, side) => {
            console.log(`Placing window at ${position} on ${side} side`);
            return { success: true, position, side };
        }
    },
    
    // Ceiling and floor operators
    place_floor: {
        name: 'place_floor',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 75 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -75 },
            'floor_placed',
            { type: 'structure_count', structure: 'floor', change: 1 }
        ],
        cost: 0.7,
        duration: 4,
        action: async (position, level) => {
            console.log(`Placing floor at ${position} on level ${level}`);
            return { success: true, position, level };
        }
    },
    
    place_ceiling: {
        name: 'place_ceiling',
        category: OperatorCategories.STRUCTURE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 75 },
            'wall_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -75 },
            'ceiling_placed',
            { type: 'structure_count', structure: 'ceiling', change: 1 }
        ],
        cost: 0.7,
        duration: 4,
        action: async (position) => {
            console.log(`Placing ceiling at ${position}`);
            return { success: true, position };
        }
    },
    
    // Defense operators
    place_turret: {
        name: 'place_turret',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'metal_frags', amount: 150 },
            { type: 'resource', resource: 'gears', amount: 2 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'metal_frags', change: -150 },
            { type: 'resource', resource: 'gears', change: -2 },
            'turret_placed',
            { type: 'defense_rating', change: 10 }
        ],
        cost: 4,
        duration: 10,
        action: async (position) => {
            console.log(`Placing auto turret at ${position}`);
            return { success: true, position, type: 'auto_turret' };
        }
    },
    
    place_shotgun_trap: {
        name: 'place_shotgun_trap',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 100 },
            { type: 'resource', resource: 'metal_frags', amount: 50 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -100 },
            { type: 'resource', resource: 'metal_frags', change: -50 },
            'trap_placed',
            { type: 'defense_rating', change: 5 }
        ],
        cost: 2,
        duration: 5,
        action: async (position) => {
            console.log(`Placing shotgun trap at ${position}`);
            return { success: true, position, type: 'shotgun_trap' };
        }
    },
    
    place_flame_turret: {
        name: 'place_flame_turret',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'metal_frags', amount: 100 },
            { type: 'resource', resource: 'low_grade_fuel', amount: 50 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'metal_frags', change: -100 },
            { type: 'resource', resource: 'low_grade_fuel', change: -50 },
            'flame_turret_placed',
            { type: 'defense_rating', change: 7 }
        ],
        cost: 3,
        duration: 7,
        action: async (position) => {
            console.log(`Placing flame turret at ${position}`);
            return { success: true, position, type: 'flame_turret' };
        }
    },
    
    add_honeycomb: {
        name: 'add_honeycomb',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 300 },
            'wall_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -300 },
            'honeycomb_added',
            { type: 'defense_rating', change: 15 }
        ],
        cost: 3,
        duration: 15,
        action: async (area) => {
            console.log(`Adding honeycomb to ${area}`);
            return { success: true, area };
        }
    },
    
    // Material upgrade operators
    upgrade_to_stone: {
        name: 'upgrade_to_stone',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'stone', amount: 200 },
            'wall_placed'
        ],
        effects: [
            { type: 'resource', resource: 'stone', change: -200 },
            'upgraded_to_stone',
            { type: 'defense_rating', change: 8 }
        ],
        cost: 2,
        duration: 5,
        action: async (structures) => {
            console.log(`Upgrading ${structures} to stone`);
            return { success: true, material: 'stone', structures };
        }
    },
    
    upgrade_to_metal: {
        name: 'upgrade_to_metal',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'metal_frags', amount: 300 },
            'upgraded_to_stone'
        ],
        effects: [
            { type: 'resource', resource: 'metal_frags', change: -300 },
            'upgraded_to_metal',
            { type: 'defense_rating', change: 12 }
        ],
        cost: 3,
        duration: 7,
        action: async (structures) => {
            console.log(`Upgrading ${structures} to metal`);
            return { success: true, material: 'metal', structures };
        }
    },
    
    upgrade_to_armored: {
        name: 'upgrade_to_armored',
        category: OperatorCategories.DEFENSE,
        preconditions: [
            { type: 'resource', resource: 'hq_metal', amount: 200 },
            'upgraded_to_metal'
        ],
        effects: [
            { type: 'resource', resource: 'hq_metal', change: -200 },
            'upgraded_to_armored',
            { type: 'defense_rating', change: 20 }
        ],
        cost: 5,
        duration: 10,
        action: async (structures) => {
            console.log(`Upgrading ${structures} to armored`);
            return { success: true, material: 'armored', structures };
        }
    },
    
    // Utility operators
    place_storage: {
        name: 'place_storage',
        category: OperatorCategories.UTILITY,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 100 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -100 },
            'storage_placed',
            { type: 'storage_capacity', change: 48 }
        ],
        cost: 1,
        duration: 3,
        action: async (position) => {
            console.log(`Placing large storage box at ${position}`);
            return { success: true, position, type: 'large_box' };
        }
    },
    
    place_workbench: {
        name: 'place_workbench',
        category: OperatorCategories.UTILITY,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 200 },
            { type: 'resource', resource: 'metal_frags', amount: 100 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -200 },
            { type: 'resource', resource: 'metal_frags', change: -100 },
            'workbench_placed',
            { type: 'tech_level', change: 1 }
        ],
        cost: 2,
        duration: 5,
        action: async (position, level) => {
            console.log(`Placing level ${level} workbench at ${position}`);
            return { success: true, position, level };
        }
    },
    
    place_tc: {
        name: 'place_tc',
        category: OperatorCategories.UTILITY,
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 1000 },
            'foundation_placed'
        ],
        effects: [
            { type: 'resource', resource: 'wood', change: -1000 },
            'tc_placed',
            { type: 'building_privilege', value: true }
        ],
        cost: 3,
        duration: 5,
        action: async (position) => {
            console.log(`Placing Tool Cupboard at ${position}`);
            return { success: true, position };
        }
    }
};

// Compound Methods - High-level building strategies
export const CompoundMethods = {
    // Base building methods
    build_starter_base: {
        name: 'build_starter_base',
        taskName: 'build_base',
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 1500 }
        ],
        subtasks: [
            { name: 'place_foundation', parameters: ['center'] },
            { name: 'place_walls', parameters: ['all_sides'] },
            { name: 'place_doorway', parameters: ['front'] },
            { name: 'place_door', parameters: ['main'] },
            { name: 'place_ceiling', parameters: ['main'] },
            { name: 'place_tc', parameters: ['center'] },
            { name: 'place_storage', parameters: ['corner'] }
        ]
    },
    
    build_main_base: {
        name: 'build_main_base',
        taskName: 'build_base',
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 5000 },
            { type: 'resource', resource: 'stone', amount: 3000 }
        ],
        subtasks: [
            { name: 'build_foundation_grid', parameters: ['3x3'] },
            { name: 'build_perimeter_walls', parameters: ['outer'] },
            { name: 'add_honeycomb', parameters: ['all'] },
            { name: 'upgrade_core', parameters: ['stone'] },
            { name: 'add_defenses', parameters: ['medium'] },
            { name: 'add_utilities', parameters: ['full'] }
        ]
    },
    
    build_raid_base: {
        name: 'build_raid_base',
        taskName: 'build_base',
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 10000 },
            { type: 'resource', resource: 'stone', amount: 5000 },
            { type: 'resource', resource: 'metal_frags', amount: 3000 }
        ],
        subtasks: [
            { name: 'build_foundation_grid', parameters: ['5x5'] },
            { name: 'build_perimeter_walls', parameters: ['double'] },
            { name: 'add_honeycomb', parameters: ['triple'] },
            { name: 'upgrade_all', parameters: ['metal'] },
            { name: 'add_turret_defense', parameters: ['full'] },
            { name: 'add_trap_defense', parameters: ['all_entrances'] },
            { name: 'create_airlock', parameters: ['all_doors'] }
        ]
    },
    
    // Defense methods
    basic_defense: {
        name: 'basic_defense',
        taskName: 'add_defenses',
        preconditions: [
            { type: 'resource', resource: 'stone', amount: 500 }
        ],
        subtasks: [
            { name: 'upgrade_to_stone', parameters: ['outer_walls'] },
            { name: 'place_door', parameters: ['reinforced'] }
        ]
    },
    
    medium_defense: {
        name: 'medium_defense',
        taskName: 'add_defenses',
        preconditions: [
            { type: 'resource', resource: 'stone', amount: 1000 },
            { type: 'resource', resource: 'metal_frags', amount: 500 }
        ],
        subtasks: [
            { name: 'upgrade_to_stone', parameters: ['all_walls'] },
            { name: 'add_honeycomb', parameters: ['single_layer'] },
            { name: 'place_shotgun_trap', parameters: ['entrance'] },
            { name: 'create_airlock', parameters: ['main_door'] }
        ]
    },
    
    maximum_defense: {
        name: 'maximum_defense',
        taskName: 'add_defenses',
        preconditions: [
            { type: 'resource', resource: 'metal_frags', amount: 2000 },
            { type: 'resource', resource: 'hq_metal', amount: 500 },
            { type: 'resource', resource: 'gears', amount: 10 }
        ],
        subtasks: [
            { name: 'upgrade_to_metal', parameters: ['all_structures'] },
            { name: 'upgrade_to_armored', parameters: ['core'] },
            { name: 'add_honeycomb', parameters: ['triple_layer'] },
            { name: 'place_turret', parameters: ['all_corners'] },
            { name: 'place_flame_turret', parameters: ['choke_points'] },
            { name: 'place_shotgun_trap', parameters: ['all_doors'] }
        ]
    },
    
    // Foundation patterns
    square_foundation: {
        name: 'square_foundation',
        taskName: 'build_foundation_grid',
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 400 }
        ],
        subtasks: [
            { name: 'place_foundation', parameters: ['0,0'] },
            { name: 'place_foundation', parameters: ['1,0'] },
            { name: 'place_foundation', parameters: ['0,1'] },
            { name: 'place_foundation', parameters: ['1,1'] }
        ]
    },
    
    hexagon_foundation: {
        name: 'hexagon_foundation',
        taskName: 'build_foundation_grid',
        preconditions: [
            { type: 'resource', resource: 'wood', amount: 700 }
        ],
        subtasks: [
            { name: 'place_foundation', parameters: ['center'] },
            { name: 'place_triangle_foundation', parameters: ['n'] },
            { name: 'place_triangle_foundation', parameters: ['ne'] },
            { name: 'place_triangle_foundation', parameters: ['se'] },
            { name: 'place_triangle_foundation', parameters: ['s'] },
            { name: 'place_triangle_foundation', parameters: ['sw'] },
            { name: 'place_triangle_foundation', parameters: ['nw'] }
        ]
    }
};

// Helper function to create operator instances
export function createOperator(operatorDef) {
    return {
        ...operatorDef,
        execute: operatorDef.action,
        validate: (state) => {
            return operatorDef.preconditions.every(condition => 
                state.satisfies([condition])
            );
        }
    };
}

// Helper function to create method instances
export function createMethod(methodDef) {
    return {
        ...methodDef,
        isApplicable: (state) => {
            return methodDef.preconditions.every(condition =>
                state.satisfies([condition])
            );
        }
    };
}

// Export all operators and methods
export const HTNOperators = Object.entries(PrimitiveOperators).reduce((acc, [key, value]) => {
    acc[key] = createOperator(value);
    return acc;
}, {});

export const HTNMethods = Object.entries(CompoundMethods).reduce((acc, [key, value]) => {
    acc[key] = createMethod(value);
    return acc;
}, {});

export default {
    HTNOperators,
    HTNMethods,
    OperatorCategories,
    MaterialCosts
};
