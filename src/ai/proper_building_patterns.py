"""
Rust Base Builder AI Framework - Proper Building Patterns
Implements proper Rust base building patterns based on real base designs.
"""
from rust_base_builder_interface import RustBaseBuilderInterface
from typing import List, Tuple, Dict, Any


import asyncio
import logging
import math

logger = logging.getLogger(__name__)

class ProperBaseBuilder:
    """
    Proper base builder that follows real Rust building patterns.
    Based on analysis of professional base designs from the Bases folder.
    """
    
    def __init__(self, interface: RustBaseBuilderInterface):
        self.interface = interface
        
        # Rust building constants
        self.FOUNDATION_SIZE = 3.0  # Rust foundation is 3x3 meters
        self.WALL_HEIGHT = 3.0      # Standard wall height
        self.DOORWAY_WIDTH = 1.0    # Doorway width
        
        # Building sequence patterns
        self.BUILDING_SEQUENCES = {
            "foundation_first": ["foundation", "walls", "doors", "floors", "roofs"],
            "defensive_first": ["foundation", "outer_walls", "inner_walls", "doors", "floors"],
            "symmetric_build": ["foundation", "walls", "doors", "floors", "roofs", "symmetry"]
        }
    
    async def build_proper_2x1_starter(self) -> bool:
        """
        Build a proper 2x1 starter base following Rust building principles.
        
        Pattern:
        1. Foundation grid (2x1)
        2. Perimeter walls with proper spacing
        3. Strategic door placement
        4. Tool cupboard placement
        5. Basic defensive features
        
        Returns:
            True if successful, False otherwise
        """
        logger.info("🏗️ Building proper 2x1 starter base...")
        
        try:
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Step 1: Foundation grid (proper 2x1 layout)
            await self.interface.select_model("stone foundation square (low)")
            
            # Place foundations in proper grid pattern
            foundation_positions = [
                (0, 0),  # Left foundation
                (1, 0)   # Right foundation
            ]
            
            for x, z in foundation_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 2: Perimeter walls (proper defensive placement)
            await self.interface.select_model("stone wall (low)")
            
            # Wall positions following proper Rust patterns
            wall_positions = [
                # Front and back walls
                (0, -1), (1, -1),  # Front
                (0, 1), (1, 1),    # Back
                # Side walls
                (-1, 0), (2, 0)    # Left and right
            ]
            
            for x, z in wall_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 3: Strategic door placement
            await self.interface.select_model("stone doorway")
            await self.interface.place_model_at_position(0, -1)  # Front entrance
            await self.interface.wait_for_placement(1)
            
            # Step 4: Tool cupboard (center placement)
            await self.interface.select_model("tool cupboard")
            await self.interface.place_model_at_position(0.5, 0, 1)  # Center, elevated
            await self.interface.wait_for_placement(1)
            
            logger.info("✅ Proper 2x1 starter base completed!")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to build proper 2x1 starter: {e}")
            return False
    
    async def build_proper_2x2_main(self) -> bool:
        """
        Build a proper 2x2 main base with defensive features.
        
        Pattern:
        1. 2x2 foundation grid
        2. Perimeter walls with corners
        3. Strategic door placement
        4. Tool cupboard in center
        5. Basic defensive features
        
        Returns:
            True if successful, False otherwise
        """
        logger.info("🏗️ Building proper 2x2 main base...")
        
        try:
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Step 1: Foundation grid (2x2)
            await self.interface.select_model("stone foundation square (low)")
            
            foundation_positions = [
                (0, 0), (1, 0),  # Front row
                (0, 1), (1, 1)   # Back row
            ]
            
            for x, z in foundation_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 2: Perimeter walls with proper corners
            await self.interface.select_model("stone wall (low)")
            
            # Wall positions for 2x2 base
            wall_positions = [
                # Front and back walls
                (0, -1), (1, -1),  # Front
                (0, 2), (1, 2),    # Back
                # Left and right walls
                (-1, 0), (-1, 1),  # Left
                (2, 0), (2, 1)     # Right
            ]
            
            for x, z in wall_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 3: Strategic door placement
            await self.interface.select_model("stone doorway")
            await self.interface.place_model_at_position(0, -1)  # Front entrance
            await self.interface.wait_for_placement(1)
            
            # Step 4: Tool cupboard in center
            await self.interface.select_model("tool cupboard")
            await self.interface.place_model_at_position(0.5, 0.5, 1)  # Center
            await self.interface.wait_for_placement(1)
            
            logger.info("✅ Proper 2x2 main base completed!")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to build proper 2x2 main: {e}")
            return False
    
    async def build_proper_honeycomb(self, center_x: int = 0, center_z: int = 0, size: int = 3) -> bool:
        """
        Build a proper honeycomb defensive layer.
        
        Args:
            center_x: X coordinate of the center
            center_z: Z coordinate of the center
            size: Size of the honeycomb layer
            
        Returns:
            True if successful, False otherwise
        """
        logger.info(f"🏗️ Building proper honeycomb at ({center_x}, {center_z})...")
        
        try:
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Step 1: Foundation grid
            await self.interface.select_model("stone foundation square (low)")
            
            # Create honeycomb foundation pattern
            foundation_positions = []
            for x in range(center_x - size, center_x + size + 1):
                for z in range(center_z - size, center_z + size + 1):
                    # Skip center area for main base
                    if abs(x - center_x) < 2 and abs(z - center_z) < 2:
                        continue
                    foundation_positions.append((x, z))
            
            for x, z in foundation_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 2: Honeycomb walls
            await self.interface.select_model("stone wall (low)")
            
            # Create honeycomb wall pattern
            wall_positions = []
            for x in range(center_x - size, center_x + size + 1):
                for z in range(center_z - size, center_z + size + 1):
                    # Skip center area
                    if abs(x - center_x) < 2 and abs(z - center_z) < 2:
                        continue
                    # Add walls around each foundation
                    wall_positions.extend([
                        (x, z - 1), (x, z + 1),  # Front and back
                        (x - 1, z), (x + 1, z)   # Left and right
                    ])
            
            for x, z in wall_positions:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Step 3: Tool cupboard in center
            await self.interface.select_model("tool cupboard")
            await self.interface.place_model_at_position(center_x, center_z, 1)
            await self.interface.wait_for_placement(1)
            
            logger.info("✅ Proper honeycomb completed!")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to build proper honeycomb: {e}")
            return False
    
    async def build_proper_airlock(self, x: int, z: int, direction: str = "north") -> bool:
        """
        Build a proper airlock entrance system.
        
        Args:
            x: X coordinate for the airlock
            z: Z coordinate for the airlock
            direction: Direction the airlock faces
            
        Returns:
            True if successful, False otherwise
        """
        logger.info(f"🏗️ Building proper airlock at ({x}, {z}) facing {direction}...")
        
        try:
            # Step 1: Foundation for airlock
            await self.interface.select_model("stone foundation square (low)")
            
            if direction in ["north", "south"]:
                # Horizontal airlock
                await self.interface.place_model_at_position(x, z)
                await self.interface.place_model_at_position(x + 1, z)
            else:
                # Vertical airlock
                await self.interface.place_model_at_position(x, z)
                await self.interface.place_model_at_position(x, z + 1)
            
            await self.interface.wait_for_placement(1)
            
            # Step 2: Airlock walls
            await self.interface.select_model("stone wall (low)")
            
            if direction in ["north", "south"]:
                # Horizontal airlock walls
                wall_positions = [
                    (x, z - 1), (x + 1, z - 1),  # Front
                    (x, z + 1), (x + 1, z + 1),  # Back
                    (x - 1, z), (x + 2, z)       # Sides
                ]
            else:
                # Vertical airlock walls
                wall_positions = [
                    (x - 1, z), (x - 1, z + 1),  # Left
                    (x + 1, z), (x + 1, z + 1),  # Right
                    (x, z - 1), (x, z + 2)       # Front and back
                ]
            
            for wx, wz in wall_positions:
                await self.interface.place_model_at_position(wx, wz)
                await self.interface.wait_for_placement(1)
            
            # Step 3: Airlock doors
            await self.interface.select_model("stone doorway")
            
            if direction == "north":
                await self.interface.place_model_at_position(x, z - 1)      # Outer door
                await self.interface.place_model_at_position(x, z + 1)      # Inner door
            elif direction == "south":
                await self.interface.place_model_at_position(x, z + 1)      # Outer door
                await self.interface.place_model_at_position(x, z - 1)      # Inner door
            elif direction == "east":
                await self.interface.place_model_at_position(x - 1, z)      # Outer door
                await self.interface.place_model_at_position(x + 1, z)      # Inner door
            elif direction == "west":
                await self.interface.place_model_at_position(x + 1, z)      # Outer door
                await self.interface.place_model_at_position(x - 1, z)      # Inner door
            
            await self.interface.wait_for_placement(1)
            
            logger.info("✅ Proper airlock completed!")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to build proper airlock: {e}")
            return False
    
    async def build_proper_multi_level(self, levels: int = 2) -> bool:
        """
        Build a proper multi-level base.
        
        Args:
            levels: Number of levels to build
            
        Returns:
            True if successful, False otherwise
        """
        logger.info(f"🏗️ Building proper {levels}-level base...")
        
        try:
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Ground level foundation
            await self.interface.select_model("stone foundation square (low)")
            await self.interface.place_model_at_position(0, 0)
            await self.interface.place_model_at_position(1, 0)
            await self.interface.wait_for_placement(1)
            
            # Ground level walls
            await self.interface.select_model("stone wall (low)")
            ground_walls = [
                (0, -1), (1, -1),  # Front
                (0, 1), (1, 1),    # Back
                (-1, 0), (2, 0)    # Sides
            ]
            
            for x, z in ground_walls:
                await self.interface.place_model_at_position(x, z)
                await self.interface.wait_for_placement(1)
            
            # Build additional levels
            for level in range(1, levels):
                # Set build height
                await self.interface.set_build_height(level)
                
                # Place floor
                await self.interface.select_model("stone floor square")
                await self.interface.place_model_at_position(0, 0, level)
                await self.interface.place_model_at_position(1, 0, level)
                await self.interface.wait_for_placement(1)
                
                # Place walls for this level
                await self.interface.select_model("stone wall (low)")
                for x, z in ground_walls:
                    await self.interface.place_model_at_position(x, z, level)
                    await self.interface.wait_for_placement(1)
            
            # Tool cupboard on top level
            await self.interface.select_model("tool cupboard")
            await self.interface.place_model_at_position(0.5, 0, levels)
            await self.interface.wait_for_placement(1)
            
            logger.info(f"✅ Proper {levels}-level base completed!")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to build proper {levels}-level base: {e}")
            return False
    
    def get_building_sequence(self, base_type: str) -> List[str]:
        """
        Get the proper building sequence for a base type.
        
        Args:
            base_type: Type of base to build
            
        Returns:
            List of building steps
        """
        sequences = {
            "2x1_starter": [
                "Clear existing base",
                "Place foundation grid (2x1)",
                "Place perimeter walls",
                "Place strategic door",
                "Place tool cupboard in center"
            ],
            "2x2_main": [
                "Clear existing base",
                "Place foundation grid (2x2)",
                "Place perimeter walls with corners",
                "Place strategic door",
                "Place tool cupboard in center"
            ],
            "honeycomb": [
                "Clear existing base",
                "Place honeycomb foundation pattern",
                "Place honeycomb wall pattern",
                "Place tool cupboard in center"
            ],
            "airlock": [
                "Place airlock foundation",
                "Place airlock walls",
                "Place airlock doors (outer and inner)"
            ],
            "multi_level": [
                "Clear existing base",
                "Place ground level foundation",
                "Place ground level walls",
                "For each level: place floor and walls",
                "Place tool cupboard on top level"
            ]
        }
        
        return sequences.get(base_type, [])
