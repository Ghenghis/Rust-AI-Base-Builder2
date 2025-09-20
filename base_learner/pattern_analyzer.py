"""Pattern Analyzer Module - Analyzes base patterns from JSON data"""

import numpy as np
from typing import Dict, List, Any
import logging

logger = logging.getLogger(__name__)

class PatternAnalyzer:
    """Analyzes structural patterns in base designs"""
    
    # Constants for analysis thresholds
    CLUSTER_DISTANCE = 3.0
    MIN_DEFENSIVE_RATIO = 0.3
    MIN_ACCESS_RATIO = 0.05
    MAX_ACCESS_RATIO = 0.2
    
    def __init__(self):
        self.last_analysis = None
        
    async def analyze(self, base_data: Dict) -> Dict[str, Any]:
        """Analyze base data for patterns"""
        try:
            entities = base_data.get('entities', [])
            
            if not entities:
                return {"error": "No entities found", "total_entities": 0}
            
            analysis = {
                "structure_analysis": self._analyze_structures(entities),
                "spatial_analysis": self._analyze_spatial_patterns(entities),
                "defensive_analysis": self._analyze_defensive_patterns(entities),
                "resource_analysis": self._analyze_resource_efficiency(entities),
                "total_entities": len(entities)
            }
            
            self.last_analysis = analysis
            return analysis
            
        except Exception as e:
            logger.error(f"Analysis failed: {e}")
            return {"error": str(e), "total_entities": 0}
    
    def _analyze_structures(self, entities: List[Dict]) -> Dict:
        """Analyze structure types and distribution"""
        structure_types = {}
        grade_distribution = {0: 0, 1: 0, 2: 0, 3: 0}
        
        for entity in entities:
            # Categorize structure
            category = self._get_structure_category(entity.get('prefabname', ''))
            structure_types[category] = structure_types.get(category, 0) + 1
            
            # Track grade
            grade = min(entity.get('grade', 0), 3)
            grade_distribution[grade] += 1
        
        total = len(entities)
        return {
            "types": structure_types,
            "grades": grade_distribution,
            "defensive_ratio": structure_types.get('walls', 0) / total if total else 0,
            "access_ratio": structure_types.get('doors', 0) / total if total else 0
        }
    
    def _get_structure_category(self, prefab: str) -> str:
        """Categorize structure by prefab name"""
        prefab_lower = prefab.lower()
        
        categories = {
            'wall': 'walls',
            'door': 'doors',
            'foundation': 'foundations',
            'floor': 'floors',
            'roof': 'roofs',
            'ceiling': 'roofs'
        }
        
        for key, category in categories.items():
            if key in prefab_lower:
                return category
        
        return 'other'
    
    def _analyze_spatial_patterns(self, entities: List[Dict]) -> Dict:
        """Analyze spatial relationships"""
        positions = []
        
        for entity in entities:
            pos = entity.get('pos', {})
            try:
                positions.append([
                    float(pos.get('x', 0)),
                    float(pos.get('y', 0)),
                    float(pos.get('z', 0))
                ])
            except (ValueError, TypeError):
                continue
        
        if not positions:
            return {"error": "No valid positions"}
        
        positions = np.array(positions)
        center = np.mean(positions, axis=0)
        distances = np.linalg.norm(positions - center, axis=1)
        
        return {
            "center": center.tolist(),
            "spread": float(np.max(distances)),
            "density": len(entities) / (np.max(distances) ** 2) if np.max(distances) > 0 else 0,
            "compactness": float(1.0 / (1.0 + np.std(distances)))
        }
    
    def _analyze_defensive_patterns(self, entities: List[Dict]) -> Dict:
        """Analyze defensive capabilities"""
        walls = []
        doors = []
        
        for entity in entities:
            prefab = entity.get('prefabname', '').lower()
            if 'wall' in prefab:
                walls.append(entity)
            elif 'door' in prefab:
                doors.append(entity)
        
        wall_grades = [w.get('grade', 0) for w in walls]
        door_grades = [d.get('grade', 0) for d in doors]
        
        return {
            "wall_count": len(walls),
            "door_count": len(doors),
            "avg_wall_grade": np.mean(wall_grades) if wall_grades else 0,
            "avg_door_grade": np.mean(door_grades) if door_grades else 0,
            "defense_score": self._calculate_defense_score(walls, doors)
        }
    
    def _calculate_defense_score(self, walls: List[Dict], doors: List[Dict]) -> float:
        """Calculate overall defense score"""
        if not walls:
            return 0.0
        
        wall_score = len(walls) / 20.0  # Normalize
        grade_score = np.mean([w.get('grade', 0) for w in walls]) / 3.0
        door_penalty = min(0.2, len(doors) * 0.02)
        
        return min(1.0, wall_score * 0.5 + grade_score * 0.5 - door_penalty)
    
    def _analyze_resource_efficiency(self, entities: List[Dict]) -> Dict:
        """Analyze resource usage efficiency"""
        material_usage = {0: 0, 1: 0, 2: 0, 3: 0}
        
        for entity in entities:
            grade = min(entity.get('grade', 0), 3)
            material_usage[grade] += 1
        
        total = len(entities)
        if total == 0:
            return {"efficiency": 0, "material_usage": material_usage}
        
        # Calculate efficiency based on material distribution
        weighted_sum = sum(grade * count for grade, count in material_usage.items())
        efficiency = weighted_sum / (total * 3)  # Normalize to 0-1
        
        return {
            "efficiency": efficiency,
            "material_usage": material_usage,
            "cost_estimate": self._estimate_cost(material_usage)
        }
    
    def _estimate_cost(self, material_usage: Dict[int, int]) -> int:
        """Estimate resource cost"""
        costs = {0: 1, 1: 5, 2: 20, 3: 50}
        return sum(costs[grade] * count for grade, count in material_usage.items())
