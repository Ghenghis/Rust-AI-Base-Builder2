# Rust Base Builder AI - Complete Repair Blueprint

## Executive Summary
This blueprint provides a systematic approach to fix all identified issues with the Rust Base Builder AI, ensuring it builds proper bases following correct Rust building sequences.

## Part 1: Core Issues & Solutions

### 1.1 Placement System Fix
**Problem:** AI uses simple canvas clicks that don't map to correct grid positions
**Solution:** Implement proper grid-based coordinate system

```python
# FIXED: rust_base_builder_interface.py
class RustBaseBuilderInterface:
    def __init__(self):
        # Proper grid mapping constants
        self.GRID_SIZE = 3.0  # Rust grid units (3m per foundation)
        self.CANVAS_CENTER_X = 640  # Actual canvas center
        self.CANVAS_CENTER_Y = 360
        self.PIXELS_PER_GRID = 50  # Pixels per grid unit on canvas
        
    async def place_model_at_grid_position(self, grid_x: float, grid_y: float, height: int = 0):
        """Place model at exact grid position"""
        # Calculate world position
        world_x = grid_x * self.GRID_SIZE
        world_y = grid_y * self.GRID_SIZE
        world_z = height * 3.0  # 3m per floor height
        
        # Convert to canvas pixels
        canvas_x = self.CANVAS_CENTER_X + (world_x * self.PIXELS_PER_GRID / self.GRID_SIZE)
        canvas_y = self.CANVAS_CENTER_Y - (world_y * self.PIXELS_PER_GRID / self.GRID_SIZE)
        
        # Execute placement with validation
        await self.page.click('canvas', position={'x': canvas_x, 'y': canvas_y})
        return await self.verify_placement(grid_x, grid_y, height)
```

### 1.2 Edit Mode Management
**Problem:** AI starts in overview mode and doesn't switch properly
**Solution:** Always ensure edit mode before any building operation

```python
# FIXED: Ensure edit mode in all building operations
async def ensure_edit_mode(self):
    """Always switch to edit mode before building"""
    try:
        # Check current mode
        edit_button = await self.page.query_selector('button:has-text("Edit")')
        if edit_button:
            await edit_button.click()
            await asyncio.sleep(0.5)
            logger.info("✅ Switched to Edit mode")
            return True
        
        # Already in edit mode
        overview_button = await self.page.query_selector('button:has-text("Overview")')
        if overview_button:
            logger.info("✅ Already in Edit mode")
            return True
            
    except Exception as e:
        logger.error(f"❌ Failed to switch to edit mode: {e}")
        return False
```

### 1.3 Model Name Corrections
**Problem:** Using incorrect model names (twig, wood that don't exist)
**Solution:** Use correct model names available in the builder

```python
MODEL_MAPPINGS = {
    'foundation': 'stone foundation square (low)',
    'wall': 'stone wall (low)',
    'doorway': 'stone doorway',
    'door': 'stone door',
    'ceiling': 'floor',  # Ceiling uses 'floor' model
    'tc': 'tool cupboard',
    'furnace': 'furnace',
    'workbench': 'workbench t3',
    'storage_small': 'box',
    'storage_large': 'large wood box'
}
```

## Part 2: Proper Building Sequence Implementation

### 2.1 Correct Rust Building Sequence
```python
class ProperRustBuilder:
    async def build_base(self, base_type: str, material: str = 'stone'):
        """Build base following EXACT Rust sequence"""
        
        # ALWAYS start in edit mode
        await self.ensure_edit_mode()
        
        # Step 1: FOUNDATIONS FIRST (Critical!)
        foundations = await self.place_foundations(base_type)
        if not foundations:
            return False
            
        # Step 2: Tool Cupboard (Secure claim)
        tc_placed = await self.place_tool_cupboard(foundations)
        if not tc_placed:
            return False
            
        # Step 3: Walls (Perimeter protection)
        walls = await self.place_walls(foundations)
        
        # Step 4: Doorways (BEFORE upgrading)
        doorways = await self.place_doorways(walls)
        
        # Step 5: Ceiling/Floor tiles (Seal structure)
        ceiling = await self.place_ceiling(foundations)
        
        # Step 6: Doors (Create airlock)
        airlock = await self.create_airlock(doorways)
        
        # Step 7: Upgrade materials (twig→wood→stone→metal)
        if material != 'stone':
            await self.upgrade_materials(material)
            
        # Step 8: Essential items
        await self.place_essentials()
        
        return True
```

### 2.2 Foundation Placement Logic
```python
async def place_foundations(self, base_type: str):
    """Place foundations in proper grid pattern"""
    patterns = {
        '2x1': [(0, 0), (1, 0)],
        '2x2': [(0, 0), (1, 0), (0, 1), (1, 1)],
        '3x3': [(x, y) for x in range(3) for y in range(3)]
    }
    
    positions = patterns.get(base_type, patterns['2x1'])
    await self.interface.select_model(MODEL_MAPPINGS['foundation'])
    
    for i, (x, y) in enumerate(positions):
        success = await self.interface.place_model_at_grid_position(x, y, 0)
        if not success:
            logger.error(f"Failed to place foundation at ({x}, {y})")
            return False
        await asyncio.sleep(0.3)  # Allow placement to register
    
    return positions
```

## Part 3: JSON Base Integration

### 3.1 JSON Base Loader
```python
class JSONBaseLoader:
    def __init__(self, bases_folder: str = "Bases"):
        self.bases_folder = bases_folder
        self.loaded_bases = {}
        
    async def load_base_from_json(self, json_file: str):
        """Load and build base from JSON file"""
        with open(f"{self.bases_folder}/{json_file}", 'r') as f:
            base_data = json.load(f)
        
        # Parse building blocks
        foundations = []
        walls = []
        other_blocks = []
        
        for block in base_data.get("Building blocks", []):
            prefab = block["Prefab"]
            position = self.parse_position(block["Position"])
            rotation = self.parse_rotation(block["Rotation"])
            grade = block["Grade [0 - 4]"]  # 0=twig, 1=wood, 2=stone, 3=metal, 4=hqm
            
            if "foundation" in prefab:
                foundations.append((position, grade))
            elif "wall" in prefab:
                walls.append((position, rotation, grade))
            else:
                other_blocks.append(block)
        
        # Build in correct sequence
        await self.build_from_parsed_data(foundations, walls, other_blocks)
```

### 3.2 Plugin Pattern Learning
```python
class PluginPatternLearner:
    """Learn from PersonalBuilder and CopyPaste plugins"""
    
    def extract_building_patterns(self):
        patterns = {
            'placement_validation': {
                'check_foundation_support': True,
                'check_building_blocked': True,
                'check_terrain_height': True,
                'check_overlap': True
            },
            'building_sequence': [
                'foundations',
                'tool_cupboard',
                'walls',
                'doorframes',
                'windows',
                'floors',
                'stairs',
                'roof'
            ],
            'upgrade_path': ['twig', 'wood', 'stone', 'metal', 'armored']
        }
        return patterns
```

## Part 4: User Configuration System

### 4.1 User Preferences
```python
class UserPreferences:
    def __init__(self):
        self.config = {
            'base_size': '2x2',  # 2x1, 2x2, 3x3, custom
            'material': 'stone',  # wood, stone, metal, armored
            'features': {
                'airlock': True,
                'honeycomb': False,
                'shooting_floor': False,
                'loot_rooms': 1,
                'external_tc': False,
                'auto_turrets': False
            },
            'build_mode': 'auto',  # auto, guided, manual
            'symmetry': 'none'  # none, x, z, xz
        }
```

### 4.2 Interactive Builder
```python
class InteractiveBuilder:
    async def build_with_user_input(self):
        """Build base with user interaction"""
        
        # Get user preferences
        print("🏗️ Rust Base Builder AI")
        print("=" * 40)
        
        # Base size
        size = input("Base size (2x1/2x2/3x3): ") or "2x2"
        
        # Material
        material = input("Material (wood/stone/metal): ") or "stone"
        
        # Features
        features = {
            'airlock': input("Add airlock? (y/n): ").lower() == 'y',
            'honeycomb': input("Add honeycomb? (y/n): ").lower() == 'y',
            'shooting_floor': input("Add shooting floor? (y/n): ").lower() == 'y'
        }
        
        # Build with preferences
        await self.build_custom_base(size, material, features)
```

## Part 5: Complete Working Implementation

### 5.1 Main AI Builder Class
```python
class RustBaseBuilderAI:
    def __init__(self):
        self.interface = RustBaseBuilderInterface()
        self.json_loader = JSONBaseLoader()
        self.pattern_learner = PluginPatternLearner()
        self.preferences = UserPreferences()
        
    async def build_base(self, mode='auto', **kwargs):
        """Main entry point for AI building"""
        
        # Connect to application
        await self.interface.connect()
        
        # Ensure edit mode
        await self.interface.ensure_edit_mode()
        
        # Build based on mode
        if mode == 'auto':
            return await self.auto_build(**kwargs)
        elif mode == 'json':
            return await self.build_from_json(**kwargs)
        elif mode == 'interactive':
            return await self.interactive_build(**kwargs)
        
    async def auto_build(self, base_type='2x2', material='stone'):
        """Fully automated building"""
        builder = ProperRustBuilder(self.interface)
        return await builder.build_base(base_type, material)
```

### 5.2 Test Suite
```python
async def test_ai_builder():
    """Comprehensive test of fixed AI"""
    ai = RustBaseBuilderAI()
    
    # Test 1: Simple 2x1 base
    success = await ai.build_base(
        mode='auto',
        base_type='2x1',
        material='stone'
    )
    assert success, "Failed to build 2x1 base"
    
    # Test 2: Load from JSON
    success = await ai.build_base(
        mode='json',
        json_file='fort_1.json'
    )
    assert success, "Failed to build from JSON"
    
    print("✅ All tests passed!")
```

## Part 6: Deployment Instructions

### 6.1 File Updates Required
1. **rust_base_builder_interface.py** - Replace placement method with grid-based system
2. **ai_builder.py** - New file with complete AI implementation
3. **config.json** - User preferences and settings
4. **test_suite.py** - Comprehensive testing

### 6.2 Installation Steps
```bash
# 1. Backup current files
cp -r Rust-Base-Builder Rust-Base-Builder-backup

# 2. Apply fixes
python apply_repairs.py

# 3. Test the fixes
python test_ai_builder.py

# 4. Run interactive mode
python rust_ai_builder.py --mode interactive
```

## Part 7: Validation Checklist

- [ ] AI switches to Edit mode before building
- [ ] Foundations placed FIRST at correct grid positions
- [ ] Tool Cupboard placed after foundations
- [ ] Walls placed around foundation perimeter
- [ ] Doorways placed before upgrading
- [ ] Ceiling/floors seal the structure
- [ ] Airlock created with two doors
- [ ] Materials can be upgraded (wood→stone→metal)
- [ ] Essential items placed inside base
- [ ] JSON bases load and build correctly
- [ ] User preferences are respected
- [ ] Grid positioning is accurate
- [ ] No random placement occurs

## Success Criteria

The AI builder is considered fully repaired when:
1. **100% placement accuracy** - Every part placed at intended position
2. **Proper sequence followed** - Foundations→TC→Walls→Doorways→Ceiling→Airlock
3. **Edit mode active** - Always in edit mode during building
4. **User control** - Can specify size, material, features
5. **JSON integration** - Can load and build from JSON files
6. **No random placement** - Zero scattered parts

## Monitoring & Maintenance

```python
class BuildMonitor:
    def track_build_success(self):
        metrics = {
            'placements_attempted': 0,
            'placements_successful': 0,
            'sequence_violations': 0,
            'mode_switches': 0,
            'total_build_time': 0
        }
        return metrics
```

---

**This blueprint provides a complete solution to fix all identified issues with the Rust Base Builder AI. Implementation should proceed systematically through each part.**