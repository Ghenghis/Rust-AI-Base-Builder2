#!/usr/bin/env python3
"""
Innovation Generator - Creates novel base designs using learned patterns
"""

import logging
import random
from typing import Dict, List, Any, Optional
from datetime import datetime
import json

logger = logging.getLogger(__name__)

class InnovationGenerator:
    """Generates innovative base designs using learned patterns and creativity"""
    
    def __init__(self):
        self.generation_history = []
        self.innovation_templates = self._initialize_templates()
        self.material_tiers = ["wood", "stone", "metal", "armored"]
        self.structure_types = [
            "foundation", "wall", "door", "window", 
            "floor", "roof", "stairs", "turret"
        ]
        
    def _initialize_templates(self) -> Dict[str, Dict]:
        """Initialize base design templates"""
        return {
            "starter": {
                "size": "2x1",
                "priority": "quick_setup",
                "features": ["basic_storage", "workbench", "sleeping_bag"],
                "typical_structures": 20
            },
            "main": {
                "size": "2x2",
                "priority": "balanced",
                "features": ["multiple_rooms", "airlock", "loot_rooms"],
                "typical_structures": 40
            },
            "hybrid": {
                "size": "variable",
                "priority": "adaptive",
                "features": ["mixed_design", "flexible_expansion", "multi_purpose"],
                "typical_structures": 50
            },
            "fortress": {
                "size": "3x3+",
                "priority": "defense",
                "features": ["heavy_honeycomb", "multiple_tcs", "turret_pods"],
                "typical_structures": 80
            },
            "bunker": {
                "size": "2x2",
                "priority": "raid_resistant",
                "features": ["bunker_seal", "stability_exploit", "hidden_loot"],
                "typical_structures": 45
            },
            "tower": {
                "size": "1x1",
                "priority": "vertical",
                "features": ["multi_floor", "sniper_nest", "minimal_footprint"],
                "typical_structures": 35
            }
        }
    
    async def generate(self, patterns: List[Dict], base_type: str = "hybrid") -> Dict[str, Any]:
        """Generate an innovative base design"""
        try:
            logger.info(f"🎨 Generating innovative {base_type} base design")
            
            # Get template
            template = self.innovation_templates.get(base_type, self.innovation_templates["hybrid"])
            
            # Generate base structure
            base_design = self._create_base_structure(template, patterns)
            
            # Add innovative features
            base_design = self._add_innovations(base_design, patterns)
            
            # Optimize design
            base_design = self._optimize_design(base_design)
            
            # Record generation
            self._record_generation(base_design)
            
            logger.info(f"✅ Generated {base_type} base with {len(base_design['entities'])} structures")
            
            return base_design
            
        except Exception as e:
            logger.error(f"Failed to generate base: {e}")
            return self._create_fallback_design(base_type)
    
    def _create_base_structure(self, template: Dict, patterns: List[Dict]) -> Dict:
        """Create the basic structure of the base"""
        base_design = {
            "base_type": template.get("size", "2x2"),
            "priority": template.get("priority", "balanced"),
            "features": template.get("features", []),
            "entities": [],
            "metadata": {
                "generated_at": datetime.now().isoformat(),
                "pattern_count": len(patterns),
                "innovation_level": "high"
            }
        }
        
        # Generate foundations
        foundations = self._generate_foundations(template)
        base_design["entities"].extend(foundations)
        
        # Generate walls based on patterns
        walls = self._generate_walls(foundations, patterns)
        base_design["entities"].extend(walls)
        
        # Add essential structures
        essentials = self._generate_essentials(template)
        base_design["entities"].extend(essentials)
        
        return base_design
    
    def _generate_foundations(self, template: Dict) -> List[Dict]:
        """Generate foundation layout"""
        foundations = []
        base_size = template.get("size", "2x2")
        
        # Parse size
        if base_size == "2x1":
            positions = [(0, 0), (1, 0)]
        elif base_size == "2x2":
            positions = [(0, 0), (1, 0), (0, 1), (1, 1)]
        elif base_size == "3x3+":
            positions = [(i, j) for i in range(3) for j in range(3)]
        elif base_size == "1x1":
            positions = [(0, 0)]
        else:  # variable/hybrid
            positions = self._generate_hybrid_layout()
        
        for i, (x, z) in enumerate(positions):
            foundation = {
                "id": i,
                "type": "foundation",
                "prefabName": "foundation.square" if random.random() > 0.3 else "foundation.triangle",
                "position": {"x": x * 3, "y": 0, "z": z * 3},
                "rotation": {"x": 0, "y": 0, "z": 0},
                "material": random.choice(["stone", "metal"]),
                "health": 250
            }
            foundations.append(foundation)
        
        return foundations
    
    def _generate_hybrid_layout(self) -> List[tuple]:
        """Generate a hybrid/variable foundation layout"""
        # Create an interesting pattern
        core = [(0, 0), (1, 0), (0, 1), (1, 1)]  # 2x2 core
        
        # Add random extensions
        extensions = []
        if random.random() > 0.5:
            extensions.extend([(2, 0), (2, 1)])  # East extension
        if random.random() > 0.5:
            extensions.extend([(0, 2), (1, 2)])  # North extension
        if random.random() > 0.5:
            extensions.append((-1, 0))  # West extension
        if random.random() > 0.5:
            extensions.append((0, -1))  # South extension
        
        return core + extensions
    
    def _generate_walls(self, foundations: List[Dict], patterns: List[Dict]) -> List[Dict]:
        """Generate walls based on foundation layout and patterns"""
        walls = []
        wall_id = len(foundations)
        
        # Extract wall patterns from learned data
        wall_patterns = self._extract_wall_patterns(patterns)
        
        for foundation in foundations:
            fx = foundation["position"]["x"]
            fz = foundation["position"]["z"]
            
            # Generate perimeter walls
            wall_positions = [
                (fx - 1.5, 0, fz, 0),  # West
                (fx + 1.5, 0, fz, 0),  # East
                (fx, 0, fz - 1.5, 90),  # South
                (fx, 0, fz + 1.5, 90)   # North
            ]
            
            for wx, wy, wz, rot in wall_positions:
                # Decide if wall should be placed (based on patterns)
                if self._should_place_wall(wall_patterns):
                    wall = {
                        "id": wall_id,
                        "type": "wall",
                        "prefabName": "wall.full" if random.random() > 0.2 else "wall.half",
                        "position": {"x": wx, "y": wy, "z": wz},
                        "rotation": {"x": 0, "y": rot, "z": 0},
                        "material": foundation["material"],
                        "health": 200
                    }
                    walls.append(wall)
                    wall_id += 1
        
        return walls
    
    def _extract_wall_patterns(self, patterns: List[Dict]) -> Dict:
        """Extract wall placement patterns from learned data"""
        wall_patterns = {
            "density": 0.8,  # Default wall density
            "preferred_type": "wall.full",
            "honeycomb_probability": 0.3
        }
        
        if patterns:
            # Analyze patterns to adjust wall placement
            for pattern in patterns:
                if "wall_density" in pattern:
                    wall_patterns["density"] = pattern["wall_density"]
                if "honeycomb" in pattern:
                    wall_patterns["honeycomb_probability"] = pattern.get("honeycomb_ratio", 0.3)
        
        return wall_patterns
    
    def _should_place_wall(self, wall_patterns: Dict) -> bool:
        """Determine if a wall should be placed based on patterns"""
        return random.random() < wall_patterns["density"]
    
    def _generate_essentials(self, template: Dict) -> List[Dict]:
        """Generate essential structures like doors, TC, etc."""
        essentials = []
        current_id = 100
        
        # Add main door
        door = {
            "id": current_id,
            "type": "door",
            "prefabName": "door.double" if "airlock" in template["features"] else "door.single",
            "position": {"x": 0, "y": 0, "z": -1.5},
            "rotation": {"x": 0, "y": 0, "z": 0},
            "material": "metal",
            "health": 150
        }
        essentials.append(door)
        current_id += 1
        
        # Add Tool Cupboard
        tc = {
            "id": current_id,
            "type": "deployable",
            "prefabName": "cupboard.tool",
            "position": {"x": 3, "y": 0, "z": 3},
            "rotation": {"x": 0, "y": 45, "z": 0},
            "material": "none",
            "health": 100
        }
        essentials.append(tc)
        current_id += 1
        
        # Add workbench if in features
        if "workbench" in template["features"]:
            workbench = {
                "id": current_id,
                "type": "deployable",
                "prefabName": "workbench.tier1",
                "position": {"x": 0, "y": 0, "z": 3},
                "rotation": {"x": 0, "y": 0, "z": 0},
                "material": "none",
                "health": 50
            }
            essentials.append(workbench)
        
        return essentials
    
    def _add_innovations(self, base_design: Dict, patterns: List[Dict]) -> Dict:
        """Add innovative features to the base design"""
        innovations = []
        
        # Analyze patterns for inspiration
        if patterns:
            # Add honeycomb if patterns suggest it
            if any("honeycomb" in str(p) for p in patterns):
                innovations.extend(self._generate_honeycomb(base_design))
            
            # Add turrets if defensive patterns detected
            if any("turret" in str(p) or "defense" in str(p) for p in patterns):
                innovations.extend(self._generate_turret_pods(base_design))
        
        # Add random innovative elements
        if random.random() > 0.5:
            innovations.extend(self._generate_trap_room())
        
        if random.random() > 0.7:
            innovations.extend(self._generate_bunker_seal())
        
        base_design["entities"].extend(innovations)
        base_design["innovations"] = len(innovations)
        
        return base_design
    
    def _generate_honeycomb(self, base_design: Dict) -> List[Dict]:
        """Generate honeycomb protection"""
        honeycomb = []
        current_id = 200
        
        # Find perimeter of existing foundations
        foundations = [e for e in base_design["entities"] if e["type"] == "foundation"]
        
        for foundation in foundations:
            fx = foundation["position"]["x"]
            fz = foundation["position"]["z"]
            
            # Add triangle foundations around perimeter
            honeycomb_positions = [
                (fx + 3, fz + 1.5),
                (fx - 3, fz + 1.5),
                (fx + 1.5, fz + 3),
                (fx + 1.5, fz - 3)
            ]
            
            for hx, hz in honeycomb_positions:
                if random.random() > 0.3:  # 70% chance for each honeycomb
                    honeycomb_piece = {
                        "id": current_id,
                        "type": "foundation",
                        "prefabName": "foundation.triangle",
                        "position": {"x": hx, "y": 0, "z": hz},
                        "rotation": {"x": 0, "y": random.choice([0, 90, 180, 270]), "z": 0},
                        "material": "stone",
                        "health": 250,
                        "purpose": "honeycomb"
                    }
                    honeycomb.append(honeycomb_piece)
                    current_id += 1
        
        return honeycomb
    
    def _generate_turret_pods(self, base_design: Dict) -> List[Dict]:
        """Generate turret pod positions"""
        turret_pods = []
        current_id = 300
        
        # Strategic positions for turrets
        turret_positions = [
            (6, 3, 6),    # Northeast corner
            (-6, 3, 6),   # Northwest corner
            (6, 3, -6),   # Southeast corner
            (-6, 3, -6)   # Southwest corner
        ]
        
        for i, (tx, ty, tz) in enumerate(turret_positions[:2]):  # Add 2 turret pods
            turret_pod = {
                "id": current_id + i,
                "type": "deployable",
                "prefabName": "autoturret",
                "position": {"x": tx, "y": ty, "z": tz},
                "rotation": {"x": 0, "y": i * 90, "z": 0},
                "material": "none",
                "health": 300,
                "purpose": "defense"
            }
            turret_pods.append(turret_pod)
        
        return turret_pods
    
    def _generate_trap_room(self) -> List[Dict]:
        """Generate a trap room design"""
        trap_room = []
        
        # Shotgun trap behind window
        trap = {
            "id": 400,
            "type": "trap",
            "prefabName": "trap.shotgun",
            "position": {"x": 0, "y": 1.5, "z": 6},
            "rotation": {"x": 0, "y": 180, "z": 0},
            "material": "none",
            "health": 100,
            "purpose": "trap"
        }
        trap_room.append(trap)
        
        return trap_room
    
    def _generate_bunker_seal(self) -> List[Dict]:
        """Generate bunker seal configuration"""
        bunker_parts = []
        
        # Roof piece that will seal when stability changes
        seal = {
            "id": 500,
            "type": "roof",
            "prefabName": "roof.slanted",
            "position": {"x": 0, "y": 6, "z": 0},
            "rotation": {"x": 45, "y": 0, "z": 0},
            "material": "armored",
            "health": 500,
            "purpose": "bunker_seal"
        }
        bunker_parts.append(seal)
        
        return bunker_parts
    
    def _optimize_design(self, base_design: Dict) -> Dict:
        """Optimize the generated design"""
        # Remove overlapping structures
        base_design["entities"] = self._remove_overlaps(base_design["entities"])
        
        # Ensure structural integrity
        base_design["entities"] = self._ensure_stability(base_design["entities"])
        
        # Calculate metrics
        base_design["metrics"] = self._calculate_metrics(base_design["entities"])
        
        return base_design
    
    def _remove_overlaps(self, entities: List[Dict]) -> List[Dict]:
        """Remove overlapping structures"""
        unique_positions = {}
        
        for entity in entities:
            pos_key = (
                entity["position"]["x"],
                entity["position"]["y"],
                entity["position"]["z"],
                entity["type"]
            )
            
            if pos_key not in unique_positions:
                unique_positions[pos_key] = entity
        
        return list(unique_positions.values())
    
    def _ensure_stability(self, entities: List[Dict]) -> List[Dict]:
        """Ensure structures have proper support"""
        # This is a simplified stability check
        # In a real implementation, you'd check Rust's stability rules
        
        foundations = [e for e in entities if e["type"] == "foundation"]
        supported_positions = {(f["position"]["x"], f["position"]["z"]) for f in foundations}
        
        valid_entities = []
        for entity in entities:
            if entity["type"] == "foundation":
                valid_entities.append(entity)
            else:
                # Check if structure is above a foundation
                pos = (entity["position"]["x"], entity["position"]["z"])
                
                # Check if position is near any foundation (within 3 units)
                is_supported = any(
                    abs(pos[0] - sup[0]) <= 3 and abs(pos[1] - sup[1]) <= 3
                    for sup in supported_positions
                )
                
                if is_supported:
                    valid_entities.append(entity)
        
        return valid_entities
    
    def _calculate_metrics(self, entities: List[Dict]) -> Dict:
        """Calculate design metrics"""
        material_counts = {}
        type_counts = {}
        
        for entity in entities:
            # Count by type
            entity_type = entity["type"]
            type_counts[entity_type] = type_counts.get(entity_type, 0) + 1
            
            # Count by material
            material = entity.get("material", "none")
            material_counts[material] = material_counts.get(material, 0) + 1
        
        return {
            "total_structures": len(entities),
            "by_type": type_counts,
            "by_material": material_counts,
            "estimated_cost": self._estimate_cost(entities),
            "defense_rating": self._calculate_defense_rating(entities)
        }
    
    def _estimate_cost(self, entities: List[Dict]) -> Dict:
        """Estimate resource cost of the design"""
        costs = {
            "wood": 0,
            "stone": 0,
            "metal": 0,
            "high_quality": 0
        }
        
        # Simplified cost calculation
        material_costs = {
            "wood": {"wood": 100},
            "stone": {"stone": 150, "wood": 50},
            "metal": {"metal_fragments": 200, "high_quality": 25},
            "armored": {"high_quality": 100, "metal_fragments": 500}
        }
        
        for entity in entities:
            material = entity.get("material", "none")
            if material in material_costs:
                for resource, amount in material_costs[material].items():
                    if resource == "metal_fragments":
                        costs["metal"] += amount
                    elif resource in costs:
                        costs[resource] += amount
        
        return costs
    
    def _calculate_defense_rating(self, entities: List[Dict]) -> float:
        """Calculate defense rating of the design"""
        score = 0.0
        
        # Factor in structure counts
        walls = len([e for e in entities if e["type"] == "wall"])
        foundations = len([e for e in entities if e["type"] == "foundation"])
        turrets = len([e for e in entities if "turret" in e.get("prefabName", "")])
        honeycomb = len([e for e in entities if e.get("purpose") == "honeycomb"])
        
        score += walls * 2
        score += foundations * 3
        score += turrets * 20
        score += honeycomb * 5
        
        # Factor in materials
        for entity in entities:
            material = entity.get("material", "wood")
            material_scores = {
                "wood": 1,
                "stone": 2,
                "metal": 4,
                "armored": 8
            }
            score += material_scores.get(material, 1)
        
        # Normalize to 0-100
        return min(100, score / 10)
    
    def _create_fallback_design(self, base_type: str) -> Dict:
        """Create a simple fallback design if generation fails"""
        return {
            "base_type": base_type,
            "error": "Generation failed - using fallback",
            "entities": [
                {
                    "id": 0,
                    "type": "foundation",
                    "prefabName": "foundation.square",
                    "position": {"x": 0, "y": 0, "z": 0},
                    "rotation": {"x": 0, "y": 0, "z": 0},
                    "material": "stone",
                    "health": 250
                }
            ],
            "metadata": {
                "generated_at": datetime.now().isoformat(),
                "fallback": True
            }
        }
    
    def _record_generation(self, base_design: Dict):
        """Record the generated design for analysis"""
        generation_record = {
            "timestamp": datetime.now().isoformat(),
            "base_type": base_design.get("base_type"),
            "structure_count": len(base_design.get("entities", [])),
            "metrics": base_design.get("metrics", {}),
            "innovations": base_design.get("innovations", 0)
        }
        
        self.generation_history.append(generation_record)
        
        # Keep only last 100 generations
        if len(self.generation_history) > 100:
            self.generation_history = self.generation_history[-100:]
    
    def get_generation_stats(self) -> Dict:
        """Get statistics about generated bases"""
        if not self.generation_history:
            return {"total_generated": 0}
        
        return {
            "total_generated": len(self.generation_history),
            "average_structures": sum(g["structure_count"] for g in self.generation_history) / len(self.generation_history),
            "total_innovations": sum(g.get("innovations", 0) for g in self.generation_history),
            "last_generation": self.generation_history[-1]["timestamp"] if self.generation_history else None
        }
