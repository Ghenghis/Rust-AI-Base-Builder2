"""
Raid Simulator for Rust Base Builder AI Framework
Analyzes base defensive capabilities against different raid types
"""
from dataclasses import dataclass
from enum import Enum
from typing import Dict, List, Tuple, Optional


import asyncio
import json
import math
import logging

logger = logging.getLogger(__name__)

class RaidType(Enum):
    """Different types of raids in Rust"""
    ROCKET_RAID = "rocket_raid"
    C4_RAID = "c4_raid"
    SATCHEL_RAID = "satchel_raid"
    EXPLOSIVE_AMMO_RAID = "explosive_ammo_raid"
    BEANCAN_RAID = "beancan_raid"
    FIRE_RAID = "fire_raid"
    MELEE_RAID = "melee_raid"

class BuildingMaterial(Enum):
    """Building materials and their properties"""
    WOOD = "wood"
    STONE = "stone"
    METAL = "metal"
    ARMORED = "armored"

@dataclass
class RaidCost:
    """Cost of a raid in resources"""
    sulfur: int
    metal_fragments: int
    cloth: int
    low_grade_fuel: int
    time_seconds: int

@dataclass
class BuildingHealth:
    """Health values for different building materials"""
    wood: int
    stone: int
    metal: int
    armored: int

@dataclass
class ExplosiveDamage:
    """Damage values for different explosives"""
    rocket: int
    c4: int
    satchel: int
    explosive_ammo: int
    beancan: int
    fire: int

class RaidSimulator:
    """Main raid simulation class"""
    
    def __init__(self):
        # Health values for different materials (based on Rust values)
        self.building_health = BuildingHealth(
            wood=100,
            stone=500,
            metal=1000,
            armored=2000
        )
        
        # Explosive damage values (based on Rust values)
        self.explosive_damage = ExplosiveDamage(
            rocket=550,  # Rocket damage
            c4=500,      # C4 damage
            satchel=220, # Satchel charge damage
            explosive_ammo=25,  # Explosive ammo damage per shot
            beancan=150, # Beancan grenade damage
            fire=5       # Fire damage per second
        )
        
        # Raid costs (resources needed)
        self.raid_costs = {
            RaidType.ROCKET_RAID: RaidCost(
                sulfur=1400,  # 1400 sulfur per rocket
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=30  # Time to craft and fire
            ),
            RaidType.C4_RAID: RaidCost(
                sulfur=2200,  # 2200 sulfur per C4
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=45
            ),
            RaidType.SATCHEL_RAID: RaidCost(
                sulfur=480,   # 480 sulfur per satchel
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=20
            ),
            RaidType.EXPLOSIVE_AMMO_RAID: RaidCost(
                sulfur=25,    # 25 sulfur per explosive ammo
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=5
            ),
            RaidType.BEANCAN_RAID: RaidCost(
                sulfur=300,   # 300 sulfur per beancan
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=15
            ),
            RaidType.FIRE_RAID: RaidCost(
                sulfur=0,
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=100,  # 100 low grade fuel
                time_seconds=10
            ),
            RaidType.MELEE_RAID: RaidCost(
                sulfur=0,
                metal_fragments=0,
                cloth=0,
                low_grade_fuel=0,
                time_seconds=60  # Time to break with melee
            )
        }
        
        # Melee damage per hit (varies by tool)
        self.melee_damage = {
            "rock": 1,
            "hatchet": 2,
            "pickaxe": 3,
            "salvaged_axe": 4,
            "salvaged_hammer": 5
        }

    def get_material_from_model(self, model_name: str) -> BuildingMaterial:
        """Extract building material from model name"""
        model_lower = model_name.lower()
        
        if "wood" in model_lower:
            return BuildingMaterial.WOOD
        elif "stone" in model_lower:
            return BuildingMaterial.STONE
        elif "metal" in model_lower:
            return BuildingMaterial.METAL
        elif "armored" in model_lower:
            return BuildingMaterial.ARMORED
        else:
            # Default to stone for unknown materials
            return BuildingMaterial.STONE

    def get_building_health(self, material: BuildingMaterial) -> int:
        """Get health value for a building material"""
        if material == BuildingMaterial.WOOD:
            return self.building_health.wood
        elif material == BuildingMaterial.STONE:
            return self.building_health.stone
        elif material == BuildingMaterial.METAL:
            return self.building_health.metal
        elif material == BuildingMaterial.ARMORED:
            return self.building_health.armored
        else:
            return self.building_health.stone

    def calculate_explosive_raids(self, base_models: List[Dict]) -> Dict:
        """Calculate raid costs for explosive raids"""
        results = {}
        
        for raid_type in [RaidType.ROCKET_RAID, RaidType.C4_RAID, RaidType.SATCHEL_RAID, 
                         RaidType.EXPLOSIVE_AMMO_RAID, RaidType.BEANCAN_RAID]:
            
            total_cost = RaidCost(0, 0, 0, 0, 0)
            raid_damage = self.get_raid_damage(raid_type)
            
            for model in base_models:
                material = self.get_material_from_model(model.get('model', ''))
                health = self.get_building_health(material)
                
                # Calculate explosives needed to destroy this building
                explosives_needed = math.ceil(health / raid_damage)
                
                # Add to total cost
                cost = self.raid_costs[raid_type]
                total_cost.sulfur += cost.sulfur * explosives_needed
                total_cost.metal_fragments += cost.metal_fragments * explosives_needed
                total_cost.cloth += cost.cloth * explosives_needed
                total_cost.low_grade_fuel += cost.low_grade_fuel * explosives_needed
                total_cost.time_seconds += cost.time_seconds * explosives_needed
            
            results[raid_type.value] = {
                "sulfur_cost": total_cost.sulfur,
                "metal_fragments_cost": total_cost.metal_fragments,
                "cloth_cost": total_cost.cloth,
                "low_grade_fuel_cost": total_cost.low_grade_fuel,
                "time_seconds": total_cost.time_seconds,
                "explosives_needed": sum(math.ceil(self.get_building_health(self.get_material_from_model(m.get('model', ''))) / raid_damage for m in base_models)
            }
        
        return results

    def get_raid_damage(self, raid_type: RaidType) -> int:
        """Get damage value for a raid type"""
        if raid_type == RaidType.ROCKET_RAID:
            return self.explosive_damage.rocket
        elif raid_type == RaidType.C4_RAID:
            return self.explosive_damage.c4
        elif raid_type == RaidType.SATCHEL_RAID:
            return self.explosive_damage.satchel
        elif raid_type == RaidType.EXPLOSIVE_AMMO_RAID:
            return self.explosive_damage.explosive_ammo
        elif raid_type == RaidType.BEANCAN_RAID:
            return self.explosive_damage.beancan
        elif raid_type == RaidType.FIRE_RAID:
            return self.explosive_damage.fire
        else:
            return 0

    def calculate_fire_raid(self, base_models: List[Dict]) -> Dict:
        """Calculate fire raid effectiveness"""
        fire_damage = self.explosive_damage.fire
        total_cost = self.raid_costs[RaidType.FIRE_RAID]
        
        # Fire is less effective against stone/metal/armored
        fire_effectiveness = {
            BuildingMaterial.WOOD: 1.0,    # 100% effective
            BuildingMaterial.STONE: 0.1,   # 10% effective
            BuildingMaterial.METAL: 0.05,  # 5% effective
            BuildingMaterial.ARMORED: 0.02 # 2% effective
        }
        
        total_fuel_needed = 0
        total_time = 0
        
        for model in base_models:
            material = self.get_material_from_model(model.get('model', ''))
            health = self.get_building_health(material)
            effectiveness = fire_effectiveness[material]
            
            # Calculate fuel needed (fire does damage over time)
            effective_damage = fire_damage * effectiveness
            if effective_damage > 0:
                fuel_needed = math.ceil(health / effective_damage) * 10  # 10 fuel per second
                total_fuel_needed += fuel_needed
                total_time += math.ceil(health / effective_damage)
        
        return {
            "low_grade_fuel_cost": total_fuel_needed,
            "time_seconds": total_time,
            "effectiveness": "High against wood, low against stone/metal/armored"
        }

    def calculate_melee_raid(self, base_models: List[Dict], tool: str = "salvaged_hammer") -> Dict:
        """Calculate melee raid effectiveness"""
        melee_damage = self.melee_damage.get(tool, 1)
        
        total_hits = 0
        total_time = 0
        
        for model in base_models:
            material = self.get_material_from_model(model.get('model', ''))
            health = self.get_building_health(material)
            
            hits_needed = math.ceil(health / melee_damage)
            total_hits += hits_needed
            total_time += hits_needed * 2  # 2 seconds per hit
        
        return {
            "total_hits": total_hits,
            "time_seconds": total_time,
            "tool_used": tool,
            "damage_per_hit": melee_damage
        }

    def analyze_base_defense(self, base_models: List[Dict]) -> Dict:
        """Comprehensive base defense analysis"""
        logger.info("🔍 Analyzing base defense capabilities...")
        
        # Calculate explosive raids
        explosive_raids = self.calculate_explosive_raids(base_models)
        
        # Calculate fire raid
        fire_raid = self.calculate_fire_raid(base_models)
        
        # Calculate melee raids with different tools
        melee_raids = {}
        for tool in self.melee_damage.keys():
            melee_raids[tool] = self.calculate_melee_raid(base_models, tool)
        
        # Calculate base statistics
        material_count = {}
        total_health = 0
        
        for model in base_models:
            material = self.get_material_from_model(model.get('model', ''))
            material_count[material.value] = material_count.get(material.value, 0) + 1
            total_health += self.get_building_health(material)
        
        # Find weakest raid method
        cheapest_raid = None
        cheapest_cost = float('inf')
        
        for raid_type, cost in explosive_raids.items():
            if cost['sulfur_cost'] < cheapest_cost:
                cheapest_cost = cost['sulfur_cost']
                cheapest_raid = raid_type
        
        return {
            "base_statistics": {
                "total_models": len(base_models),
                "material_breakdown": material_count,
                "total_health": total_health,
                "average_health_per_model": total_health / len(base_models) if base_models else 0
            },
            "explosive_raids": explosive_raids,
            "fire_raid": fire_raid,
            "melee_raids": melee_raids,
            "defense_analysis": {
                "cheapest_raid_method": cheapest_raid,
                "cheapest_raid_cost": cheapest_cost,
                "defense_rating": self.calculate_defense_rating(base_models),
                "recommendations": self.generate_defense_recommendations(base_models, material_count)
            }
        }

    def calculate_defense_rating(self, base_models: List[Dict]) -> str:
        """Calculate overall defense rating"""
        if not base_models:
            return "No Defense"
        
        material_count = {}
        for model in base_models:
            material = self.get_material_from_model(model.get('model', ''))
            material_count[material.value] = material_count.get(material.value, 0) + 1
        
        total_models = len(base_models)
        armored_ratio = material_count.get('armored', 0) / total_models
        metal_ratio = material_count.get('metal', 0) / total_models
        stone_ratio = material_count.get('stone', 0) / total_models
        wood_ratio = material_count.get('wood', 0) / total_models
        
        if armored_ratio > 0.5:
            return "Excellent Defense"
        elif metal_ratio > 0.7:
            return "Very Good Defense"
        elif metal_ratio > 0.4 or stone_ratio > 0.8:
            return "Good Defense"
        elif stone_ratio > 0.5:
            return "Fair Defense"
        elif wood_ratio > 0.5:
            return "Poor Defense"
        else:
            return "Weak Defense"

    def generate_defense_recommendations(self, base_models: List[Dict], material_count: Dict) -> List[str]:
        """Generate defense improvement recommendations"""
        recommendations = []
        
        total_models = len(base_models)
        if total_models == 0:
            return ["Build a base first!"]
        
        wood_ratio = material_count.get('wood', 0) / total_models
        stone_ratio = material_count.get('stone', 0) / total_models
        metal_ratio = material_count.get('metal', 0) / total_models
        armored_ratio = material_count.get('armored', 0) / total_models
        
        if wood_ratio > 0.3:
            recommendations.append("Replace wood structures with stone for better defense")
        
        if stone_ratio > 0.5 and metal_ratio < 0.3:
            recommendations.append("Upgrade key structures to metal for improved protection")
        
        if metal_ratio > 0.4 and armored_ratio < 0.1:
            recommendations.append("Consider upgrading critical areas to armored")
        
        if total_models < 20:
            recommendations.append("Add more structures to increase raid cost")
        
        if not any("door" in model.get('model', '').lower() for model in base_models):
            recommendations.append("Add doors to control access and slow raiders")
        
        if not any("wall" in model.get('model', '').lower() for model in base_models):
            recommendations.append("Add walls to create defensive barriers")
        
        return recommendations

    async def simulate_raid_scenario(self, base_models: List[Dict], raid_type: RaidType, 
                                   attacker_resources: Dict) -> Dict:
        """Simulate a specific raid scenario"""
        logger.info(f"🎯 Simulating {raid_type.value} raid...")
        
        if raid_type == RaidType.FIRE_RAID:
            raid_result = self.calculate_fire_raid(base_models)
        elif raid_type in [RaidType.MELEE_RAID]:
            raid_result = self.calculate_melee_raid(base_models)
        else:
            explosive_raids = self.calculate_explosive_raids(base_models)
            raid_result = explosive_raids[raid_type.value]
        
        # Check if attacker has enough resources
        can_raid = True
        missing_resources = {}
        
        if raid_type == RaidType.FIRE_RAID:
            if attacker_resources.get('low_grade_fuel', 0) < raid_result['low_grade_fuel_cost']:
                can_raid = False
                missing_resources['low_grade_fuel'] = raid_result['low_grade_fuel_cost'] - attacker_resources.get('low_grade_fuel', 0)
        else:
            if attacker_resources.get('sulfur', 0) < raid_result['sulfur_cost']:
                can_raid = False
                missing_resources['sulfur'] = raid_result['sulfur_cost'] - attacker_resources.get('sulfur', 0)
        
        return {
            "raid_type": raid_type.value,
            "can_raid": can_raid,
            "raid_cost": raid_result,
            "missing_resources": missing_resources,
            "success_probability": 1.0 if can_raid else 0.0,
            "time_to_raid": raid_result.get('time_seconds', 0)
        }

# Example usage and testing
async def test_raid_simulator():
    """Test the raid simulator with sample data"""
    simulator = RaidSimulator()
    
    # Sample base models
    sample_base = [
        {"model": "StoneFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
        {"model": "StoneWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        {"model": "MetalDoor", "position": {"x": 0, "y": 1, "z": 1}},
        {"model": "StoneFoundationSquareLow", "position": {"x": 2, "y": 0, "z": 0}},
        {"model": "StoneWallHigh", "position": {"x": 2, "y": 1, "z": 0}},
    ]
    
    # Analyze base defense
    analysis = simulator.analyze_base_defense(sample_base)
    
    print("🛡️ Base Defense Analysis:")
    print(f"Total models: {analysis['base_statistics']['total_models']}")
    print(f"Defense rating: {analysis['defense_analysis']['defense_rating']}")
    print(f"Cheapest raid: {analysis['defense_analysis']['cheapest_raid_method']}")
    print(f"Cost: {analysis['defense_analysis']['cheapest_raid_cost']} sulfur")
    
    print("\n💡 Recommendations:")
    for rec in analysis['defense_analysis']['recommendations']:
        print(f"- {rec}")
    
    # Simulate specific raid
    attacker_resources = {"sulfur": 10000, "low_grade_fuel": 1000}
    rocket_raid = await simulator.simulate_raid_scenario(
        sample_base, RaidType.ROCKET_RAID, attacker_resources
    )
    
    print(f"\n🚀 Rocket Raid Simulation:")
    print(f"Can raid: {rocket_raid['can_raid']}")
    print(f"Cost: {rocket_raid['raid_cost']['sulfur_cost']} sulfur")
    print(f"Time: {rocket_raid['time_to_raid']} seconds")

if __name__ == "__main__":
    asyncio.run(test_raid_simulator())

