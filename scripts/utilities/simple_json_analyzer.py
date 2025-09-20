from collections import defaultdict, Counter
from typing import Dict, List, Tuple, Optional

import json
import re
import logging

logger = logging.getLogger(__name__)

class SimpleJSONAnalyzer:
    """Simple JSON analyzer that can handle malformed JSON files"""
    
    def __init__(self):
        self.prefab_mapping = {
            # Foundation mappings
            "foundation.prefab": "stone foundation square (low)",
            "foundation.triangle.prefab": "stone foundation triangle (low)",
            "foundation.steps.prefab": "stone foundation steps (low)",
            
            # Wall mappings
            "wall.prefab": "stone wall (low)",
            "wall.low.prefab": "stone wall (low)",
            "wall.half.prefab": "stone wall (mid)",
            "wall.external.high.prefab": "stone wall (high)",
            
            # Floor/Ceiling mappings
            "floor.prefab": "stone ceiling (low)",
            "floor.triangle.prefab": "stone ceiling triangle (low)",
            "roof.prefab": "stone roof (low)",
            
            # Doorway mappings
            "doorway.prefab": "stone doorway",
            "doorway.doorway.prefab": "stone doorway",
            
            # Door mappings
            "door.prefab": "stone door",
            "door.hinged.prefab": "stone door",
            
            # Tool Cupboard
            "cupboard.tool.prefab": "tool cupboard",
            
            # Crafting stations
            "furnace.prefab": "furnace",
            "workbench.prefab": "workbench",
            "workbench1.prefab": "workbench level 1",
            "workbench2.prefab": "workbench level 2",
            "workbench3.prefab": "workbench level 3",
            
            # Storage
            "box.wooden.large.prefab": "large box",
            "box.wooden.prefab": "small box",
            "locker.prefab": "locker",
        }
    
    def analyze_json_base(self, json_file_path: str) -> Dict:
        """Analyze a JSON base file using regex parsing for malformed JSON"""
        try:
            with open(json_file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Try to extract building blocks using regex
            building_blocks = self._extract_building_blocks_regex(content)
            
            if building_blocks:
                return self._analyze_building_blocks(building_blocks)
            else:
                # Try to extract entities using regex
                entities = self._extract_entities_regex(content)
                if entities:
                    return self._analyze_entities(entities)
                else:
                    logger.warning(f"Could not extract building data from {json_file_path}")
                    return {}
                    
        except Exception as e:
            logger.error(f"Error analyzing {json_file_path}: {e}")
            return {}
    
    def _extract_building_blocks_regex(self, content: str) -> List[Dict]:
        """Extract building blocks using regex patterns"""
        building_blocks = []
        
        # Pattern to match building block entries
        pattern = r'"Prefab":\s*"([^"]+)",\s*"Skin":\s*(\d+),\s*"Position":\s*"([^"]+)",\s*"Rotation":\s*"([^"]+)",\s*"Grade\s*\[\d+\s*-\s*\d+\]":\s*(\d+)'
        
        matches = re.findall(pattern, content)
        
        for match in matches:
            prefab, skin, position, rotation, grade = match
            building_blocks.append({
                "Prefab": prefab,
                "Skin": int(skin),
                "Position": position,
                "Rotation": rotation,
                "Grade [0 - 4]": int(grade)
            })
        
        return building_blocks
    
    def _extract_entities_regex(self, content: str) -> List[Dict]:
        """Extract entities using regex patterns"""
        entities = []
        
        # Pattern to match entity entries
        pattern = r'"prefabname":\s*"([^"]+)",\s*"pos":\s*{\s*"x":\s*([^,]+),\s*"y":\s*([^,]+),\s*"z":\s*([^}]+)\s*},\s*"rot":\s*{\s*"x":\s*([^,]+),\s*"y":\s*([^,]+),\s*"z":\s*([^}]+)\s*},\s*"grade":\s*(\d+)'
        
        matches = re.findall(pattern, content)
        
        for match in matches:
            prefab, px, py, pz, rx, ry, rz, grade = match
            entities.append({
                "prefabname": prefab,
                "pos": {"x": float(px), "y": float(py), "z": float(pz)},
                "rot": {"x": float(rx), "y": float(ry), "z": float(rz)},
                "grade": int(grade)
            })
        
        return entities
    
    def _analyze_building_blocks(self, building_blocks: List[Dict]) -> Dict:
        """Analyze building blocks data"""
        components = []
        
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
            
            components.append({
                "prefab": prefab,
                "position": position,
                "rotation": rotation,
                "grade": grade,
                "skin_id": skin_id,
                "type": component_type
            })
        
        return self._analyze_components(components)
    
    def _analyze_entities(self, entities: List[Dict]) -> Dict:
        """Analyze entities data"""
        components = []
        
        for entity in entities:
            prefab = entity.get("prefabname", "")
            pos = entity.get("pos", {})
            rot = entity.get("rot", {})
            grade = entity.get("grade", 0)
            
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
            
            components.append({
                "prefab": prefab,
                "position": position,
                "rotation": rotation,
                "grade": grade,
                "type": component_type
            })
        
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
    
    def _analyze_components(self, components: List[Dict]) -> Dict:
        """Analyze components to extract building patterns"""
        if not components:
            return {}
        
        # Count components by type
        type_counts = Counter(comp["type"] for comp in components)
        
        # Analyze spatial patterns
        spatial_analysis = self._analyze_spatial_patterns(components)
        
        # Analyze grade progression
        grade_analysis = self._analyze_grade_progression(components)
        
        # Determine base type
        base_type = self._determine_base_type(components)
        
        # Analyze foundation pattern
        foundations = [c for c in components if c["type"] == "foundation"]
        foundation_pattern = self._analyze_foundation_pattern(foundations)
        
        # Analyze wall pattern
        walls = [c for c in components if c["type"] == "wall"]
        wall_pattern = self._analyze_wall_pattern(walls)
        
        # Analyze doorway pattern
        doorways = [c for c in components if c["type"] == "doorway"]
        doorway_pattern = self._analyze_doorway_pattern(doorways)
        
        # Analyze airlock pattern
        doors = [c for c in components if c["type"] == "door"]
        airlock_pattern = self._analyze_airlock_pattern(doors)
        
        return {
            "total_components": len(components),
            "components_by_type": dict(type_counts),
            "spatial_analysis": spatial_analysis,
            "grade_analysis": grade_analysis,
            "base_type": base_type,
            "foundation_pattern": foundation_pattern,
            "wall_pattern": wall_pattern,
            "doorway_pattern": doorway_pattern,
            "airlock_pattern": airlock_pattern,
            "building_sequence": self._generate_building_sequence(components)
        }
    
    def _analyze_spatial_patterns(self, components: List[Dict]) -> Dict:
        """Analyze spatial distribution of components"""
        if not components:
            return {}
        
        # Calculate bounds
        x_coords = [comp["position"][0] for comp in components]
        y_coords = [comp["position"][1] for comp in components]
        z_coords = [comp["position"][2] for comp in components]
        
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
    
    def _analyze_grade_progression(self, components: List[Dict]) -> Dict:
        """Analyze material grade progression"""
        grade_counts = Counter(comp["grade"] for comp in components)
        grade_distribution = {f"grade_{grade}": count for grade, count in grade_counts.items()}
        
        return {
            "grade_distribution": grade_distribution,
            "highest_grade": max(grade_counts.keys()) if grade_counts else 0
        }
    
    def _determine_base_type(self, components: List[Dict]) -> str:
        """Determine the type of base based on components"""
        foundation_count = len([c for c in components if c["type"] == "foundation"])
        
        if foundation_count <= 2:
            return "starter"
        elif foundation_count <= 6:
            return "small"
        elif foundation_count <= 20:
            return "medium"
        else:
            return "large"
    
    def _analyze_foundation_pattern(self, foundations: List[Dict]) -> Dict:
        """Analyze foundation placement pattern"""
        if not foundations:
            return {}
        
        return {
            "count": len(foundations),
            "shape": "rectangular" if len(foundations) <= 4 else "complex"
        }
    
    def _analyze_wall_pattern(self, walls: List[Dict]) -> Dict:
        """Analyze wall placement pattern"""
        if not walls:
            return {}
        
        return {
            "count": len(walls),
            "forms_enclosure": len(walls) >= 4
        }
    
    def _analyze_doorway_pattern(self, doorways: List[Dict]) -> Dict:
        """Analyze doorway placement pattern"""
        if not doorways:
            return {}
        
        return {
            "count": len(doorways),
            "positions": [d["position"] for d in doorways]
        }
    
    def _analyze_airlock_pattern(self, doors: List[Dict]) -> Dict:
        """Analyze airlock pattern from door placements"""
        if not doors:
            return {}
        
        return {
            "count": len(doors),
            "has_proper_airlock": len(doors) >= 2
        }
    
    def _generate_building_sequence(self, components: List[Dict]) -> List[Dict]:
        """Generate building sequence from components"""
        # Group by type and sort by priority
        type_priority = {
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
        
        # Sort components by type priority
        sorted_components = sorted(components, key=lambda x: type_priority.get(x["type"], 11))
        
        # Group by type
        by_type = defaultdict(list)
        for comp in sorted_components:
            by_type[comp["type"]].append(comp)
        
        # Generate sequence
        sequence = []
        for comp_type, comps in by_type.items():
            sequence.append({
                "type": comp_type,
                "count": len(comps),
                "components": comps
            })
        
        return sequence

# Test the simple analyzer
if __name__ == "__main__":
    analyzer = SimpleJSONAnalyzer()
    
    # Test with the problematic JSON files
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
            print(f"✅ Analysis successful!")
            print(f"📊 Total components: {analysis.get('total_components', 0)}")
            print(f"🏗️ Base type: {analysis.get('base_type', 'unknown')}")
            print(f"🧱 Components by type: {analysis.get('components_by_type', {})}")
            
            # Show building sequence
            building_sequence = analysis.get('building_sequence', [])
            print(f"\n📋 Building sequence ({len(building_sequence)} steps):")
            for i, step in enumerate(building_sequence[:5]):  # Show first 5 steps
                print(f"  {i+1}. {step['type']} - {step['count']} items")
            
            if len(building_sequence) > 5:
                print(f"  ... and {len(building_sequence) - 5} more steps")
        else:
            print("❌ Analysis failed")
