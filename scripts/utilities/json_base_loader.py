"""
Rust Base Builder AI Framework - JSON Base Loader
Loads and builds bases from the actual JSON base designs in the Bases folder.
"""
from rust_base_builder_interface import RustBaseBuilderInterface
from typing import List, Dict, Any, Tuple


import asyncio
import json
import logging
import math

logger = logging.getLogger(__name__)

class JSONBaseLoader:
    """
    Loads and builds bases from JSON base design files.
    Follows the exact placement patterns from professional base designs.
    """
    
    def __init__(self, interface: RustBaseBuilderInterface):
        self.interface = interface
        
        # Prefab name mapping from JSON to UI model names
        self.prefab_mapping = {
            "assets/prefabs/building core/foundation/foundation.prefab": "stone foundation square (low)",
            "assets/prefabs/building core/foundation.triangle/foundation.triangle.prefab": "stone foundation triangle (low)",
            "assets/prefabs/building core/wall.low/wall.low.prefab": "stone wall (low)",
            "assets/prefabs/building core/wall.half/wall.half.prefab": "stone wall (mid)",
            "assets/prefabs/building core/wall/wall.prefab": "stone wall (high)",
            "assets/prefabs/building core/floor/floor.prefab": "stone floor square",
            "assets/prefabs/building core/floor.triangle/floor.triangle.prefab": "stone floor triangle",
            "assets/prefabs/building core/doorway/doorway.prefab": "stone doorway",
            "assets/prefabs/building core/wall.frame/wall.frame.prefab": "stone wall frame",
            "assets/prefabs/building core/roof/roof.prefab": "stone roof (square)",
            "assets/prefabs/building core/roof.triangle/roof.triangle.prefab": "stone roof (triangle)",
            "assets/prefabs/building core/stairs.l/stairs.l.prefab": "stone stairs (L shape)",
            "assets/prefabs/building core/stairs.u/stairs.u.prefab": "stone stairs (U shape)",
            "assets/prefabs/building core/window/window.prefab": "stone window",
            "assets/prefabs/deployable/tool cupboard/tool_cupboard.prefab": "tool cupboard",
            "assets/prefabs/deployable/furnace/furnace.prefab": "furnace",
            "assets/prefabs/deployable/large wood storage/box.wooden.large.prefab": "large wood box",
            "assets/prefabs/deployable/sleeping bag/sleepingbag_leather_deployed.prefab": "sleeping bag",
            "assets/prefabs/deployable/workbench/workbench3.prefab": "workbench t3"
        }
        
        # Rotation mapping from degrees to UI rotation
        self.rotation_mapping = {
            0: 0, 45: 45, 90: 90, 135: 135, 180: 180, 225: 225, 270: 270, 315: 315
        }
    
    async def load_base_from_json(self, json_file_path: str) -> bool:
        """
        Load and build a base from a JSON file.
        
        Args:
            json_file_path: Path to the JSON base file
            
        Returns:
            True if successful, False otherwise
        """
        try:
            logger.info(f"🏗️ Loading base from {json_file_path}...")
            
            # Load JSON file with error handling
            try:
                with open(json_file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    # Fix common JSON issues
                    content = content.replace('"Prevent Buildong Colliders"', '"Prevent Building Colliders"')
                    base_data = json.loads(content)
            except json.JSONDecodeError as e:
                logger.error(f"❌ JSON parsing error: {e}")
                return False
            
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Get building blocks
            if "Building blocks" in base_data:
                building_blocks = base_data["Building blocks"]
            elif "entities" in base_data:
                building_blocks = base_data["entities"]
            else:
                logger.error("❌ Invalid JSON format - no building blocks found")
                return False
            
            # Get offset if available
            offset = self._parse_offset(base_data.get("Offset", "(0, 0, 0)"))
            
            # Sort building blocks by type for proper building order
            sorted_blocks = self._sort_building_blocks(building_blocks)
            
            # Build each component
            for i, block in enumerate(sorted_blocks):
                try:
                    await self._place_building_block(block, offset, i)
                    await self.interface.wait_for_placement(0.5)  # Small delay between placements
                except Exception as e:
                    logger.warning(f"⚠️ Failed to place block {i}: {e}")
                    continue
            
            logger.info(f"✅ Base loaded successfully from {json_file_path}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to load base from {json_file_path}: {e}")
            return False
    
    def _parse_offset(self, offset_str: str) -> Tuple[float, float, float]:
        """Parse offset string like '(0, 5, 0)' into coordinates."""
        try:
            # Remove parentheses and split by comma
            coords = offset_str.strip('()').split(',')
            return (float(coords[0]), float(coords[1]), float(coords[2]))
        except:
            return (0, 0, 0)
    
    def _sort_building_blocks(self, blocks: List[Dict]) -> List[Dict]:
        """Sort building blocks by type for proper building order."""
        # Define building order priority
        build_order = {
            "foundation": 1,
            "wall": 2,
            "floor": 3,
            "doorway": 4,
            "window": 5,
            "roof": 6,
            "stairs": 7,
            "deployable": 8
        }
        
        def get_priority(block):
            prefab = block.get("Prefab", "")
            for key, priority in build_order.items():
                if key in prefab.lower():
                    return priority
            return 9  # Unknown items last
        
        return sorted(blocks, key=get_priority)
    
    async def _place_building_block(self, block: Dict, offset: Tuple[float, float, float], index: int) -> bool:
        """Place a single building block."""
        try:
            # Get prefab name
            prefab = block.get("Prefab", "")
            if not prefab:
                return False
            
            # Map prefab to UI model name
            model_name = self.prefab_mapping.get(prefab)
            if not model_name:
                logger.debug(f"⚠️ Unknown prefab: {prefab}")
                return False
            
            # Get position
            pos = block.get("Position", {})
            if isinstance(pos, str):
                # Parse string position like "(0.0, 1.0, 2.0)"
                pos = self._parse_position_string(pos)
            
            x = pos.get("x", 0) + offset[0]
            y = pos.get("y", 0) + offset[1]
            z = pos.get("z", 0) + offset[2]
            
            # Convert to grid coordinates (approximate)
            grid_x = int(round(x / 3.0))  # Rust foundation is 3x3 meters
            grid_z = int(round(z / 3.0))
            grid_y = int(round(y / 3.0))  # Height level
            
            # Get rotation
            rotation = block.get("Rotation", {})
            if isinstance(rotation, str):
                rotation = self._parse_rotation_string(rotation)
            
            rot_y = rotation.get("y", 0)
            
            # Select model
            await self.interface.select_model(model_name)
            
            # Place model
            await self.interface.place_model_at_position(grid_x, grid_z, grid_y)
            
            # Apply rotation if needed
            if rot_y != 0:
                await self._apply_rotation(rot_y)
            
            logger.debug(f"✅ Placed {model_name} at ({grid_x}, {grid_z}, {grid_y})")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to place building block: {e}")
            return False
    
    def _parse_position_string(self, pos_str: str) -> Dict[str, float]:
        """Parse position string like '(0.0, 1.0, 2.0)' into coordinates."""
        try:
            coords = pos_str.strip('()').split(',')
            return {
                "x": float(coords[0]),
                "y": float(coords[1]),
                "z": float(coords[2])
            }
        except:
            return {"x": 0, "y": 0, "z": 0}
    
    def _parse_rotation_string(self, rot_str: str) -> Dict[str, float]:
        """Parse rotation string like '(0.0, 90.0, 0.0)' into rotations."""
        try:
            coords = rot_str.strip('()').split(',')
            return {
                "x": float(coords[0]),
                "y": float(coords[1]),
                "z": float(coords[2])
            }
        except:
            return {"x": 0, "y": 0, "z": 0}
    
    async def _apply_rotation(self, rotation_y: float) -> bool:
        """Apply rotation to the placed model."""
        try:
            # Map rotation to keyboard input
            if rotation_y == 90:
                await self.interface.page.keyboard.press('E')
            elif rotation_y == 180:
                await self.interface.page.keyboard.press('E')
                await self.interface.page.keyboard.press('E')
            elif rotation_y == 270:
                await self.interface.page.keyboard.press('Q')
            elif rotation_y == 45:
                await self.interface.page.keyboard.press('E')
                await self.interface.page.keyboard.press('Q')
            elif rotation_y == 135:
                await self.interface.page.keyboard.press('E')
                await self.interface.page.keyboard.press('E')
                await self.interface.page.keyboard.press('Q')
            elif rotation_y == 225:
                await self.interface.page.keyboard.press('Q')
                await self.interface.page.keyboard.press('Q')
                await self.interface.page.keyboard.press('E')
            elif rotation_y == 315:
                await self.interface.page.keyboard.press('Q')
                await self.interface.page.keyboard.press('E')
            
            return True
        except Exception as e:
            logger.error(f"❌ Failed to apply rotation: {e}")
            return False
    
    async def list_available_bases(self) -> List[str]:
        """List all available base JSON files."""
        import os
        bases_dir = "Bases"
        if not os.path.exists(bases_dir):
            return []
        
        json_files = [f for f in os.listdir(bases_dir) if f.endswith('.json')]
        return json_files
    
    async def build_base_by_name(self, base_name: str) -> bool:
        """Build a base by its name from the Bases folder."""
        json_files = await self.list_available_bases()
        
        if base_name not in json_files:
            logger.error(f"❌ Base '{base_name}' not found. Available bases: {json_files}")
            return False
        
        json_path = f"Bases/{base_name}"
        return await self.load_base_from_json(json_path)
