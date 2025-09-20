from building_validator import BuildingValidator
from json_base_analyzer import JSONBaseAnalyzer, BaseComponent
from typing import Dict, List, Tuple, Optional

import asyncio
import logging
import json
import os

logger = logging.getLogger(__name__)

class JSONPatternBuilder:
    """Builds bases following exact patterns from JSON base files"""
    
    def __init__(self, interface):
        self.interface = interface
        self.analyzer = JSONBaseAnalyzer()
        self.validator = BuildingValidator()
        self.current_base_analysis = None
        self.building_log = []
    
    async def build_from_json(self, json_file_path: str, base_name: str = None) -> bool:
        """Build a base following the exact pattern from a JSON file"""
        try:
            if not os.path.exists(json_file_path):
                logger.error(f"JSON file not found: {json_file_path}")
                return False
            
            self.log(f"🏗️ Building base from JSON: {json_file_path}")
            
            # Step 1: Analyze the JSON base
            self.log("📊 Analyzing JSON base pattern...")
            analysis = self.analyzer.analyze_json_base(json_file_path)
            
            if not analysis:
                self.log("❌ Failed to analyze JSON base")
                return False
            
            self.current_base_analysis = analysis
            self.validator.reset()
            
            # Step 2: No need to clear - canvas starts empty
            self.log("✅ Canvas is clean and ready for building...")
            
            # Step 3: Generate building instructions
            self.log("📋 Generating building instructions...")
            instructions = self.analyzer.generate_building_instructions(analysis)
            
            if not instructions:
                self.log("❌ Failed to generate building instructions")
                return False
            
            # Step 4: Follow building instructions step by step
            self.log(f"🔨 Following {len(instructions)} building steps...")
            
            for i, instruction in enumerate(instructions):
                self.log(f"\n📌 Step {instruction['step']}: {instruction['description']}")
                
                success = await self._execute_building_step(instruction)
                if not success:
                    self.log(f"❌ Failed at step {instruction['step']}: {instruction['description']}")
                    return False
                
                # Small delay between steps
                await asyncio.sleep(0.5)
            
            # Step 5: Validate the built base
            self.log("✅ Base building completed! Generating validation report...")
            report = self.validator.generate_validation_report()
            self.log(report)
            
            return True
            
        except Exception as e:
            self.log(f"❌ Error building from JSON: {e}")
            return False
    
    async def _execute_building_step(self, instruction: Dict) -> bool:
        """Execute a single building step"""
        try:
            step_type = instruction["type"]
            components = instruction["components"]
            
            if step_type == "foundation":
                return await self._place_foundations(components)
            elif step_type == "tool_cupboard":
                return await self._place_tool_cupboard(components)
            elif step_type == "wall":
                return await self._place_walls(components)
            elif step_type == "doorway":
                return await self._place_doorways(components)
            elif step_type == "ceiling":
                return await self._place_ceiling(components)
            elif step_type == "door":
                return await self._place_doors(components)
            elif step_type == "furnace":
                return await self._place_furnaces(components)
            elif step_type == "workbench":
                return await self._place_workbenches(components)
            elif step_type == "box":
                return await self._place_storage(components)
            elif step_type == "roof":
                return await self._place_roof(components)
            else:
                return await self._place_other_components(components)
                
        except Exception as e:
            self.log(f"❌ Error executing building step: {e}")
            return False
    
    async def _place_foundations(self, components: List[Dict]) -> bool:
        """Place foundations following JSON pattern"""
        self.log(f"🏗️ Placing {len(components)} foundations...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            # Convert prefab to model name
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone foundation square (low)")
            
            # Convert coordinates (JSON coordinates might need adjustment)
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            # Place the foundation
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)  # Small delay between placements
        
        return True
    
    async def _place_tool_cupboard(self, components: List[Dict]) -> bool:
        """Place Tool Cupboard following JSON pattern"""
        self.log(f"🔧 Placing {len(components)} Tool Cupboard(s)...")
        
        for component in components:
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = "tool cupboard"
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_walls(self, components: List[Dict]) -> bool:
        """Place walls following JSON pattern"""
        self.log(f"🧱 Placing {len(components)} walls...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone wall (low)")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_doorways(self, components: List[Dict]) -> bool:
        """Place doorways following JSON pattern"""
        self.log(f"🚪 Placing {len(components)} doorways...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone doorway")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_ceiling(self, components: List[Dict]) -> bool:
        """Place ceiling/floor tiles following JSON pattern"""
        self.log(f"🏠 Placing {len(components)} ceiling tiles...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone ceiling (low)")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_doors(self, components: List[Dict]) -> bool:
        """Place doors following JSON pattern"""
        self.log(f"🚪 Placing {len(components)} doors...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone door")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_furnaces(self, components: List[Dict]) -> bool:
        """Place furnaces following JSON pattern"""
        self.log(f"🔥 Placing {len(components)} furnaces...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "furnace")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_workbenches(self, components: List[Dict]) -> bool:
        """Place workbenches following JSON pattern"""
        self.log(f"⚒️ Placing {len(components)} workbenches...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "workbench")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_storage(self, components: List[Dict]) -> bool:
        """Place storage following JSON pattern"""
        self.log(f"📦 Placing {len(components)} storage items...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "small box")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_roof(self, components: List[Dict]) -> bool:
        """Place roof tiles following JSON pattern"""
        self.log(f"🏠 Placing {len(components)} roof tiles...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            model_name = self.analyzer.prefab_mapping.get(prefab, "stone roof (low)")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    async def _place_other_components(self, components: List[Dict]) -> bool:
        """Place other components following JSON pattern"""
        self.log(f"🔧 Placing {len(components)} other components...")
        
        for component in components:
            prefab = component["prefab"]
            position = component["position"]
            rotation = component["rotation"]
            grade = component["grade"]
            
            # Try to map the prefab, fallback to a generic name
            model_name = self.analyzer.prefab_mapping.get(prefab, "unknown component")
            x, y, z = self._convert_coordinates(position)
            rot_y = self._convert_rotation(rotation)
            
            # Skip unknown components for now
            if model_name == "unknown component":
                self.log(f"  ⚠️ Skipping unknown component: {prefab}")
                continue
            
            success = await self.interface.place_model(model_name, x, y, z, rot_y)
            if success:
                self.validator.log_placement(model_name, x, y, z, rot_y, self._grade_to_material(grade))
                self.log(f"  ✅ Placed {model_name} at ({x:.2f}, {y:.2f}, {z:.2f})")
            else:
                self.log(f"  ❌ Failed to place {model_name}")
                return False
            
            await asyncio.sleep(0.3)
        
        return True
    
    def _convert_coordinates(self, position: Tuple[float, float, float]) -> Tuple[float, float, float]:
        """Convert JSON coordinates to game coordinates"""
        x, y, z = position
        
        # JSON coordinates might need scaling or offset adjustment
        # This is a simplified conversion - may need adjustment based on actual game scale
        return (x, y, z)
    
    def _convert_rotation(self, rotation: Tuple[float, float, float]) -> float:
        """Convert JSON rotation to game rotation (Y-axis only)"""
        try:
            rx, ry, rz = rotation
            
            # Ensure ry is a number
            if isinstance(ry, str):
                ry = float(ry)
            
            # Convert to degrees and return Y rotation
            return ry * 180 / 3.14159  # Convert radians to degrees
        except (ValueError, TypeError):
            return 0.0
    
    def _grade_to_material(self, grade: int) -> str:
        """Convert grade number to material name"""
        grade_mapping = {
            0: "twig",
            1: "wood", 
            2: "stone",
            3: "metal",
            4: "armored"
        }
        return grade_mapping.get(grade, "stone")
    
    def log(self, message: str):
        """Add a message to the building log"""
        self.building_log.append(message)
        logger.info(message)
        print(message)  # Also print to console for real-time feedback
    
    def get_building_log(self) -> List[str]:
        """Get the complete building log"""
        return self.building_log
    
    def get_validation_report(self) -> str:
        """Get the validation report"""
        return self.validator.generate_validation_report()
    
    async def build_from_pattern(self, pattern: Dict) -> bool:
        """Build a base from a simple pattern dictionary"""
        try:
            self.log("🏗️ Building base from pattern...")
            
            # No need to clear - canvas starts empty
            
            # Build components from pattern
            components = pattern.get('components', [])
            self.log(f"📋 Building {len(components)} components...")
            
            for i, component in enumerate(components):
                component_type = component.get('type', '')
                position = component.get('position', [0, 0, 0])
                rotation = component.get('rotation', [0, 0, 0])
                
                # Convert to model name (simplified mapping)
                model_name = self._convert_type_to_model_name(component_type)
                
                # Convert coordinates
                x, y, z = position[0], position[1], position[2]
                rot_y = rotation[1] if len(rotation) > 1 else 0
                
                # Place the model
                success = await self.interface.place_model_at_position(x, z)
                if success:
                    self.log(f"  ✅ Placed {model_name} at ({x}, {y}, {z})")
                    await asyncio.sleep(0.5)  # Small delay
                else:
                    self.log(f"  ❌ Failed to place {model_name}")
                    return False
            
            self.log("✅ Pattern building completed!")
            return True
            
        except Exception as e:
            self.log(f"❌ Error building from pattern: {e}")
            return False
    
    def _convert_type_to_model_name(self, component_type: str) -> str:
        """Convert component type to model name"""
        type_mapping = {
            'StoneFoundationSquareLow': 'stone foundation square (low)',
            'StoneFoundationSquareMid': 'stone foundation square (mid)',
            'StoneFoundationSquareHigh': 'stone foundation square (high)',
            'StoneWallLow': 'stone wall (low)',
            'StoneWallMid': 'stone wall (mid)',
            'StoneWallHigh': 'stone wall (high)',
            'ToolCupboard': 'tool cupboard',
            'Furnace': 'furnace',
            'Workbench': 'workbench t3',
            'SmallBox': 'small box',
            'LargeBox': 'large box'
        }
        return type_mapping.get(component_type, 'stone foundation square (low)')

# Example usage
if __name__ == "__main__":
    print("JSON Pattern Builder Module")
    print("Use with: JSONPatternBuilder(interface)")
    print("Then call: await builder.build_from_json('path/to/base.json')")
    print("Or: await builder.build_from_pattern(pattern_dict)")
