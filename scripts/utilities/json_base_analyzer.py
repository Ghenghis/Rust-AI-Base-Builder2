from collections import defaultdict, Counter
from dataclasses import dataclass
from typing import Dict, List, Tuple, Optional

import json
import math
import logging

logger = logging.getLogger(__name__)

@dataclass
class BaseComponent:
    """Represents a single component in a base design"""
    prefab_name: str
    position: Tuple[float, float, float]
    rotation: Tuple[float, float, float]
    grade: int
    skin_id: int = 0
    component_type: str = "unknown"
    building_priority: int = 0

class JSONBaseAnalyzer:
    """Analyzes JSON base files to understand building patterns and sequences"""
    
    def __init__(self):
        self.prefab_mapping = {
            # Foundation mappings
            "assets/prefabs/building core/foundation/foundation.prefab": "stone foundation square (low)",
            "assets/prefabs/building core/foundation.triangle/foundation.triangle.prefab": "stone foundation triangle (low)",
            "assets/prefabs/building core/foundation.steps/foundation.steps.prefab": "stone foundation steps (low)",
            
            # Wall mappings
            "assets/prefabs/building core/wall/wall.prefab": "stone wall (low)",
            "assets/prefabs/building core/wall.low/wall.low.prefab": "stone wall (low)",
            "assets/prefabs/building core/wall.half/wall.half.prefab": "stone wall (mid)",
            "assets/prefabs/building core/wall.external.high/wall.external.high.prefab": "stone wall (high)",
            
            # Floor/Ceiling mappings
            "assets/prefabs/building core/floor/floor.prefab": "stone ceiling (low)",
            "assets/prefabs/building core/floor.triangle/floor.triangle.prefab": "stone ceiling triangle (low)",
            "assets/prefabs/building core/roof/roof.prefab": "stone roof (low)",
            
            # Doorway mappings
            "assets/prefabs/building core/doorway/doorway.prefab": "stone doorway",
            "assets/prefabs/building core/doorway.doorway/doorway.doorway.prefab": "stone doorway",
            
            # Door mappings
            "assets/prefabs/building core/door/door.prefab": "stone door",
            "assets/prefabs/building core/door.hinged/door.hinged.prefab": "stone door",
            
            # Tool Cupboard
            "assets/prefabs/building core/cupboard.tool/cupboard.tool.prefab": "tool cupboard",
            
            # Crafting stations
            "assets/prefabs/deployable/furnace/furnace.prefab": "furnace",
            "assets/prefabs/deployable/workbench/workbench.prefab": "workbench",
            "assets/prefabs/deployable/workbench1/workbench1.prefab": "workbench level 1",
            "assets/prefabs/deployable/workbench2/workbench2.prefab": "workbench level 2",
            "assets/prefabs/deployable/workbench3/workbench3.prefab": "workbench level 3",
            
            # Storage
            "assets/prefabs/deployable/large wood storage/box.wooden.large.prefab": "large box",
            "assets/prefabs/deployable/woodenbox/box.wooden.prefab": "small box",
            "assets/prefabs/deployable/locker/locker.prefab": "locker",
            
            # Other components
            "assets/prefabs/deployable/repair bench/repairbench.prefab": "repair bench",
            "assets/prefabs/deployable/rug/rug.prefab": "rug",
            "assets/prefabs/deployable/rug.bear/rug.bear.prefab": "bear rug",
            "assets/prefabs/deployable/rug.hide/rug.hide.prefab": "hide rug",
        }
        
        # Building priority order (lower number = higher priority)
        self.building_priorities = {
            "foundation": 1,
            "tool_cupboard": 2,
            "wall": 3,
            "doorway": 4,
            "ceiling": 5,
            "door": 6,
            "furnace": 7,
            "workbench": 8,
            "box": 9,
            "roof": 10,
            "other": 11
        }
    
    def analyze_json_base(self, json_file_path: str) -> Dict:
        """Analyze a JSON base file and extract building patterns"""
        try:
            # Read file content first to fix common issues
            with open(json_file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Fix common JSON issues
            content = self._fix_json_issues(content)
            
            # Parse JSON
            data = json.loads(content)
            
            # Handle different JSON formats
            if "Building blocks" in data:
                return self._analyze_building_blocks_format(data)
            elif "entities" in data:
                return self._analyze_entities_format(data)
            else:
                logger.warning(f"Unknown JSON format in {json_file_path}")
                return {}
                
        except Exception as e:
            logger.error(f"Error analyzing {json_file_path}: {e}")
            return {}
    
    def _fix_json_issues(self, content: str) -> str:
        """Fix common JSON formatting issues"""
        # Fix common typos
        content = content.replace("Buildong", "Building")
        content = content.replace("Prevent Buildong Colliders", "Prevent Building Colliders")
        
        # Fix common JSON syntax issues
        content = content.replace("'", '"')  # Replace single quotes with double quotes
        
        # Fix trailing commas (basic fix)
        content = content.replace(',}', '}')
        content = content.replace(',]', ']')
        
        return content
    
    def _analyze_building_blocks_format(self, data: Dict) -> Dict:
        """Analyze the 'Building blocks' format"""
        components = []
        building_blocks = data.get("Building blocks", [])
        
        for block in building_blocks:
            prefab = block.get("Prefab", "")
            position_str = block.get("Position", "(0,0,0)")
            rotation_str = block.get("Rotation", "(0,0,0)")
            grade = block.get("Grade [0 - 4]", 0)
            skin_id = block.get("Skin", 0)
            
            # Parse position and rotation
            position = self._parse_position(position_str)
            rotation = self._parse_rotation(rotation_str)
            
            # Map prefab to component type
            component_type = self._get_component_type(prefab)
            building_priority = self.building_priorities.get(component_type, 11)
            
            component = BaseComponent(
                prefab_name=prefab,
                position=position,
                rotation=rotation,
                grade=grade,
                skin_id=skin_id,
                component_type=component_type,
                building_priority=building_priority
            )
            components.append(component)
        
        return self._analyze_components(components)
    
    def _analyze_entities_format(self, data: Dict) -> Dict:
        """Analyze the 'entities' format"""
        components = []
        entities = data.get("entities", [])
        
        for entity in entities:
            prefab = entity.get("prefabname", "")
            pos = entity.get("pos", {})
            rot = entity.get("rot", {})
            grade = entity.get("grade", 0)
            skin_id = entity.get("skinid", 0)
            
            position = (
                pos.get("x", 0),
                pos.get("y", 0),
                pos.get("z", 0)
            )
            rotation = (
                rot.get("x", 0),
                rot.get("y", 0),
                rot.get("z", 0)
            )
            
            # Map prefab to component type
            component_type = self._get_component_type(prefab)
            building_priority = self.building_priorities.get(component_type, 11)
            
            component = BaseComponent(
                prefab_name=prefab,
                position=position,
                rotation=rotation,
                grade=grade,
                skin_id=skin_id,
                component_type=component_type,
                building_priority=building_priority
            )
            components.append(component)
        
        return self._analyze_components(components)
    
    def _parse_position(self, position_str: str) -> Tuple[float, float, float]:
        """Parse position string like '(x, y, z)'"""
        try:
            # Remove parentheses and split by comma
            coords = position_str.strip('()').split(',')
            return (float(coords[0].strip()), float(coords[1].strip()), float(coords[2].strip()))
        except (ValueError, IndexError):
            return (0, 0, 0)
    
    def _parse_rotation(self, rotation_str: str) -> Tuple[float, float, float]:
        """Parse rotation string like '(x, y, z)'"""
        try:
            # Remove parentheses and split by comma
            coords = rotation_str.strip('()').split(',')
            return (float(coords[0].strip()), float(coords[1].strip()), float(coords[2].strip()))
        except (ValueError, IndexError):
            return (0, 0, 0)
    
    def _get_component_type(self, prefab_name: str) -> str:
        """Determine component type from prefab name"""
        prefab_lower = prefab_name.lower()
        
        if "foundation" in prefab_lower:
            return "foundation"
        elif "cupboard" in prefab_lower or "tool" in prefab_lower:
            return "tool_cupboard"
        elif "wall" in prefab_lower:
            return "wall"
        elif "doorway" in prefab_lower:
            return "doorway"
        elif "door" in prefab_lower:
            return "door"
        elif "floor" in prefab_lower or "ceiling" in prefab_lower:
            return "ceiling"
        elif "roof" in prefab_lower:
            return "roof"
        elif "furnace" in prefab_lower:
            return "furnace"
        elif "workbench" in prefab_lower:
            return "workbench"
        elif "box" in prefab_lower or "storage" in prefab_lower:
            return "box"
        else:
            return "other"
    
    def _analyze_components(self, components: List[BaseComponent]) -> Dict:
        """Analyze components to extract building patterns"""
        if not components:
            return {}
        
        # Sort by building priority
        components.sort(key=lambda x: x.building_priority)
        
        # Group by component type
        by_type = defaultdict(list)
        for comp in components:
            by_type[comp.component_type].append(comp)
        
        # Analyze building sequence
        building_sequence = []
        for comp in components:
            building_sequence.append({
                "type": comp.component_type,
                "prefab": comp.prefab_name,
                "position": comp.position,
                "rotation": comp.rotation,
                "grade": comp.grade,
                "priority": comp.building_priority
            })
        
        # Analyze spatial patterns
        spatial_analysis = self._analyze_spatial_patterns(components)
        
        # Analyze grade progression
        grade_analysis = self._analyze_grade_progression(components)
        
        # Count components by type
        type_counts = Counter(comp.component_type for comp in components)
        
        return {
            "total_components": len(components),
            "building_sequence": building_sequence,
            "components_by_type": dict(type_counts),
            "spatial_analysis": spatial_analysis,
            "grade_analysis": grade_analysis,
            "base_type": self._determine_base_type(components),
            "foundation_pattern": self._analyze_foundation_pattern(by_type.get("foundation", [])),
            "wall_pattern": self._analyze_wall_pattern(by_type.get("wall", [])),
            "doorway_pattern": self._analyze_doorway_pattern(by_type.get("doorway", [])),
            "airlock_pattern": self._analyze_airlock_pattern(by_type.get("door", [])),
        }
    
    def _analyze_spatial_patterns(self, components: List[BaseComponent]) -> Dict:
        """Analyze spatial distribution of components"""
        if not components:
            return {}
        
        # Calculate bounds
        x_coords = [comp.position[0] for comp in components]
        y_coords = [comp.position[1] for comp in components]
        z_coords = [comp.position[2] for comp in components]
        
        return {
            "bounds": {
                "min_x": min(x_coords),
                "max_x": max(x_coords),
                "min_y": min(y_coords),
                "max_y": max(y_coords),
                "min_z": min(z_coords),
                "max_z": max(z_coords)
            },
            "center": (
                (min(x_coords) + max(x_coords)) / 2,
                (min(y_coords) + max(y_coords)) / 2,
                (min(z_coords) + max(z_coords)) / 2
            ),
            "dimensions": {
                "width": max(x_coords) - min(x_coords),
                "height": max(y_coords) - min(y_coords),
                "depth": max(z_coords) - min(z_coords)
            }
        }
    
    def _analyze_grade_progression(self, components: List[BaseComponent]) -> Dict:
        """Analyze material grade progression"""
        grade_counts = Counter(comp.grade for comp in components)
        grade_distribution = {f"grade_{grade}": count for grade, count in grade_counts.items()}
        
        # Check if grades follow proper progression
        grades_used = sorted(grade_counts.keys())
        proper_progression = grades_used == list(range(len(grades_used)))
        
        return {
            "grade_distribution": grade_distribution,
            "proper_progression": proper_progression,
            "highest_grade": max(grades_used) if grades_used else 0
        }
    
    def _determine_base_type(self, components: List[BaseComponent]) -> str:
        """Determine the type of base based on components"""
        foundation_count = len([c for c in components if c.component_type == "foundation"])
        wall_count = len([c for c in components if c.component_type == "wall"])
        
        if foundation_count <= 2:
            return "starter"
        elif foundation_count <= 6:
            return "small"
        elif foundation_count <= 20:
            return "medium"
        else:
            return "large"
    
    def _analyze_foundation_pattern(self, foundations: List[BaseComponent]) -> Dict:
        """Analyze foundation placement pattern"""
        if not foundations:
            return {}
        
        # Group by Y level (height)
        by_height = defaultdict(list)
        for foundation in foundations:
            by_height[foundation.position[1]].append(foundation)
        
        # Analyze grid pattern
        grid_pattern = self._analyze_grid_pattern(foundations)
        
        return {
            "count": len(foundations),
            "levels": len(by_height),
            "grid_pattern": grid_pattern,
            "shape": self._determine_foundation_shape(foundations)
        }
    
    def _analyze_wall_pattern(self, walls: List[BaseComponent]) -> Dict:
        """Analyze wall placement pattern"""
        if not walls:
            return {}
        
        # Group by height level
        by_height = defaultdict(list)
        for wall in walls:
            by_height[wall.position[1]].append(wall)
        
        return {
            "count": len(walls),
            "levels": len(by_height),
            "enclosure_pattern": self._analyze_enclosure_pattern(walls)
        }
    
    def _analyze_doorway_pattern(self, doorways: List[BaseComponent]) -> Dict:
        """Analyze doorway placement pattern"""
        if not doorways:
            return {}
        
        return {
            "count": len(doorways),
            "positions": [d.position for d in doorways],
            "rotations": [d.rotation for d in doorways]
        }
    
    def _analyze_airlock_pattern(self, doors: List[BaseComponent]) -> Dict:
        """Analyze airlock pattern from door placements"""
        if not doors:
            return {}
        
        # Group doors by similar positions (airlock pairs)
        door_groups = self._group_doors_by_proximity(doors)
        
        return {
            "count": len(doors),
            "airlock_groups": len(door_groups),
            "has_proper_airlock": len(door_groups) > 0
        }
    
    def _analyze_grid_pattern(self, components: List[BaseComponent]) -> Dict:
        """Analyze if components follow a grid pattern"""
        if len(components) < 2:
            return {"is_grid": False}
        
        # Check if positions are on a regular grid
        x_positions = [c.position[0] for c in components]
        z_positions = [c.position[2] for c in components]
        
        # Find common spacing
        x_spacing = self._find_common_spacing(x_positions)
        z_spacing = self._find_common_spacing(z_positions)
        
        return {
            "is_grid": x_spacing > 0 and z_spacing > 0,
            "x_spacing": x_spacing,
            "z_spacing": z_spacing
        }
    
    def _find_common_spacing(self, positions: List[float]) -> float:
        """Find common spacing between positions"""
        if len(positions) < 2:
            return 0
        
        positions = sorted(set(positions))
        spacings = []
        
        for i in range(1, len(positions)):
            spacing = positions[i] - positions[i-1]
            if spacing > 0:
                spacings.append(spacing)
        
        if not spacings:
            return 0
        
        # Find the most common spacing
        spacing_counts = Counter(spacings)
        return spacing_counts.most_common(1)[0][0]
    
    def _determine_foundation_shape(self, foundations: List[BaseComponent]) -> str:
        """Determine the shape of the foundation layout"""
        if len(foundations) <= 1:
            return "single"
        elif len(foundations) <= 4:
            return "small_rectangular"
        else:
            return "complex"
    
    def _analyze_enclosure_pattern(self, walls: List[BaseComponent]) -> Dict:
        """Analyze how walls form enclosures"""
        # This is a simplified analysis
        return {
            "forms_enclosure": len(walls) >= 4,
            "wall_count": len(walls)
        }
    
    def _group_doors_by_proximity(self, doors: List[BaseComponent], threshold: float = 2.0) -> List[List[BaseComponent]]:
        """Group doors that are close together (airlock pairs)"""
        groups = []
        used_doors = set()
        
        for i, door1 in enumerate(doors):
            if i in used_doors:
                continue
            
            group = [door1]
            used_doors.add(i)
            
            for j, door2 in enumerate(doors[i+1:], i+1):
                if j in used_doors:
                    continue
                
                distance = math.sqrt(
                    (door1.position[0] - door2.position[0])**2 +
                    (door1.position[1] - door2.position[1])**2 +
                    (door1.position[2] - door2.position[2])**2
                )
                
                if distance <= threshold:
                    group.append(door2)
                    used_doors.add(j)
            
            if len(group) > 1:  # Only include groups with multiple doors
                groups.append(group)
        
        return groups
    
    def generate_building_instructions(self, analysis: Dict) -> List[Dict]:
        """Generate step-by-step building instructions from analysis"""
        instructions = []
        
        if not analysis or "building_sequence" not in analysis:
            return instructions
        
        # Group by building priority
        by_priority = defaultdict(list)
        for step in analysis["building_sequence"]:
            by_priority[step["priority"]].append(step)
        
        # Generate instructions for each priority level
        for priority in sorted(by_priority.keys()):
            components = by_priority[priority]
            component_type = components[0]["type"]
            
            instruction = {
                "step": len(instructions) + 1,
                "priority": priority,
                "type": component_type,
                "description": self._get_step_description(component_type, len(components)),
                "components": components,
                "placement_order": self._determine_placement_order(components)
            }
            instructions.append(instruction)
        
        return instructions
    
    def _get_step_description(self, component_type: str, count: int) -> str:
        """Get human-readable description for building step"""
        descriptions = {
            "foundation": f"Place {count} foundation(s) to create the base footprint",
            "tool_cupboard": f"Place Tool Cupboard for base claim",
            "wall": f"Place {count} wall(s) around the perimeter",
            "doorway": f"Place {count} doorway(s) for access",
            "ceiling": f"Place {count} ceiling/floor tile(s)",
            "door": f"Place {count} door(s) for airlock security",
            "furnace": f"Place {count} furnace(s) for smelting",
            "workbench": f"Place {count} workbench(s) for crafting",
            "box": f"Place {count} storage box(es)",
            "roof": f"Place {count} roof tile(s)",
            "other": f"Place {count} other component(s)"
        }
        return descriptions.get(component_type, f"Place {count} {component_type}(s)")
    
    def _determine_placement_order(self, components: List[Dict]) -> List[Dict]:
        """Determine the optimal placement order for components"""
        # For now, return components in the order they appear
        # In a more sophisticated system, this could optimize for:
        # - Minimizing travel distance
        # - Following logical building patterns
        # - Avoiding conflicts
        return components

# Example usage and testing
if __name__ == "__main__":
    analyzer = JSONBaseAnalyzer()
    
    # Test with a sample JSON file
    json_files = [
        "Bases/fort_1.json",
        "Bases/castle_1.json",
        "Bases/bestbase.json"
    ]
    
    for json_file in json_files:
        print(f"\n🔍 Analyzing {json_file}")
        print("=" * 50)
        
        analysis = analyzer.analyze_json_base(json_file)
        
        if analysis:
            print(f"📊 Total components: {analysis.get('total_components', 0)}")
            print(f"🏗️ Base type: {analysis.get('base_type', 'unknown')}")
            print(f"🧱 Components by type: {analysis.get('components_by_type', {})}")
            
            # Generate building instructions
            instructions = analyzer.generate_building_instructions(analysis)
            print(f"\n📋 Building Instructions ({len(instructions)} steps):")
            for instruction in instructions:
                print(f"  {instruction['step']}. {instruction['description']}")
        else:
            print("❌ Failed to analyze file")
