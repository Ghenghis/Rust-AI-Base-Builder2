"""
Raid Analysis Integration for Rust Base Builder AI Framework
Integrates raid simulation with the base building AI
"""
from raid_simulator import RaidSimulator, RaidType
from rust_base_builder_interface import RustBaseBuilderInterface
from typing import Dict, List, Optional


import asyncio
import json
import logging

logger = logging.getLogger(__name__)

class RaidAnalysisIntegration:
    """Integrates raid analysis with the base building AI"""
    
    def __init__(self, interface: RustBaseBuilderInterface):
        self.interface = interface
        self.raid_simulator = RaidSimulator()
    
    async def analyze_current_base(self) -> Dict:
        """Analyze the currently built base for raid defense"""
        logger.info("🔍 Analyzing current base for raid defense...")
        
        try:
            # Get current base state
            state = await self.interface.get_current_state()
            if not state or 'models' not in state:
                logger.warning("No base models found to analyze")
                return {"error": "No base models found"}
            
            # Convert state to raid simulator format
            base_models = []
            for model_id, model_data in state['models'].items():
                base_models.append({
                    "model": model_data.get('model', ''),
                    "position": model_data.get('position', {}),
                    "rotation": model_data.get('rotation', {}),
                    "id": model_id
                })
            
            # Run raid analysis
            analysis = self.raid_simulator.analyze_base_defense(base_models)
            
            logger.info(f"✅ Base analysis complete: {analysis['defense_analysis']['defense_rating']}")
            return analysis
            
        except Exception as e:
            logger.error(f"❌ Error analyzing base: {e}")
            return {"error": str(e)}
    
    async def get_raid_recommendations(self) -> List[str]:
        """Get specific recommendations for improving base defense"""
        analysis = await self.analyze_current_base()
        
        if "error" in analysis:
            return [f"Error: {analysis['error']}"]
        
        return analysis['defense_analysis']['recommendations']
    
    async def simulate_raid_against_base(self, raid_type: RaidType, 
                                       attacker_resources: Dict) -> Dict:
        """Simulate a specific raid against the current base"""
        logger.info(f"🎯 Simulating {raid_type.value} raid against current base...")
        
        try:
            # Get current base state
            state = await self.interface.get_current_state()
            if not state or 'models' not in state:
                return {"error": "No base models found"}
            
            # Convert to raid simulator format
            base_models = []
            for model_id, model_data in state['models'].items():
                base_models.append({
                    "model": model_data.get('model', ''),
                    "position": model_data.get('position', {}),
                    "rotation": model_data.get('rotation', {}),
                    "id": model_id
                })
            
            # Simulate raid
            raid_result = await self.raid_simulator.simulate_raid_scenario(
                base_models, raid_type, attacker_resources
            )
            
            return raid_result
            
        except Exception as e:
            logger.error(f"❌ Error simulating raid: {e}")
            return {"error": str(e)}
    
    async def get_defense_rating(self) -> str:
        """Get the current base's defense rating"""
        analysis = await self.analyze_current_base()
        
        if "error" in analysis:
            return "Unknown"
        
        return analysis['defense_analysis']['defense_rating']
    
    async def get_cheapest_raid_method(self) -> Dict:
        """Get the cheapest way to raid the current base"""
        analysis = await self.analyze_current_base()
        
        if "error" in analysis:
            return {"error": analysis['error']}
        
        return {
            "method": analysis['defense_analysis']['cheapest_raid_method'],
            "cost": analysis['defense_analysis']['cheapest_raid_cost'],
            "sulfur_cost": analysis['explosive_raids'].get(
                analysis['defense_analysis']['cheapest_raid_method'], {}
            ).get('sulfur_cost', 0)
        }
    
    async def compare_base_defense(self, base_models_1: List[Dict], 
                                 base_models_2: List[Dict]) -> Dict:
        """Compare defense capabilities of two different base designs"""
        logger.info("⚖️ Comparing base defense capabilities...")
        
        analysis_1 = self.raid_simulator.analyze_base_defense(base_models_1)
        analysis_2 = self.raid_simulator.analyze_base_defense(base_models_2)
        
        return {
            "base_1": {
                "defense_rating": analysis_1['defense_analysis']['defense_rating'],
                "cheapest_raid_cost": analysis_1['defense_analysis']['cheapest_raid_cost'],
                "total_health": analysis_1['base_statistics']['total_health']
            },
            "base_2": {
                "defense_rating": analysis_2['defense_analysis']['defense_rating'],
                "cheapest_raid_cost": analysis_2['defense_analysis']['cheapest_raid_cost'],
                "total_health": analysis_2['base_statistics']['total_health']
            },
            "comparison": {
                "better_defense": "base_1" if analysis_1['defense_analysis']['cheapest_raid_cost'] > analysis_2['defense_analysis']['cheapest_raid_cost'] else "base_2",
                "cost_difference": abs(analysis_1['defense_analysis']['cheapest_raid_cost'] - analysis_2['defense_analysis']['cheapest_raid_cost']),
                "health_difference": abs(analysis_1['base_statistics']['total_health'] - analysis_2['base_statistics']['total_health'])
            }
        }
    
    async def generate_defense_report(self) -> str:
        """Generate a comprehensive defense report for the current base"""
        analysis = await self.analyze_current_base()
        
        if "error" in analysis:
            return f"Error generating report: {analysis['error']}"
        
        report = []
        report.append("🛡️ BASE DEFENSE REPORT")
        report.append("=" * 50)
        
        # Base statistics
        stats = analysis['base_statistics']
        report.append(f"📊 Base Statistics:")
        report.append(f"  • Total Models: {stats['total_models']}")
        report.append(f"  • Total Health: {stats['total_health']}")
        report.append(f"  • Average Health/Model: {stats['average_health_per_model']:.1f}")
        
        # Material breakdown
        report.append(f"\n🏗️ Material Breakdown:")
        for material, count in stats['material_breakdown'].items():
            percentage = (count / stats['total_models']) * 100
            report.append(f"  • {material.title()}: {count} ({percentage:.1f}%)")
        
        # Defense rating
        defense = analysis['defense_analysis']
        report.append(f"\n🛡️ Defense Rating: {defense['defense_rating']}")
        
        # Cheapest raid method
        report.append(f"\n💰 Cheapest Raid Method:")
        report.append(f"  • Method: {defense['cheapest_raid_method']}")
        report.append(f"  • Cost: {defense['cheapest_raid_cost']} sulfur")
        
        # Explosive raid costs
        report.append(f"\n💥 Explosive Raid Costs:")
        for raid_type, cost in analysis['explosive_raids'].items():
            report.append(f"  • {raid_type.replace('_', ' ').title()}: {cost['sulfur_cost']} sulfur")
        
        # Fire raid
        fire_raid = analysis['fire_raid']
        report.append(f"\n🔥 Fire Raid:")
        report.append(f"  • Cost: {fire_raid['low_grade_fuel_cost']} low grade fuel")
        report.append(f"  • Time: {fire_raid['time_seconds']} seconds")
        report.append(f"  • Effectiveness: {fire_raid['effectiveness']}")
        
        # Melee raids
        report.append(f"\n🔨 Melee Raids:")
        for tool, melee_data in analysis['melee_raids'].items():
            report.append(f"  • {tool.replace('_', ' ').title()}: {melee_data['total_hits']} hits, {melee_data['time_seconds']} seconds")
        
        # Recommendations
        report.append(f"\n💡 Defense Recommendations:")
        for i, rec in enumerate(defense['recommendations'], 1):
            report.append(f"  {i}. {rec}")
        
        return "\n".join(report)

# Example usage and testing
async def test_raid_analysis_integration():
    """Test the raid analysis integration"""
    interface = RustBaseBuilderInterface()
    await interface.connect()
    
    raid_analysis = RaidAnalysisIntegration(interface)
    
    print("🧪 Testing Raid Analysis Integration")
    print("=" * 50)
    
    # Test defense rating
    rating = await raid_analysis.get_defense_rating()
    print(f"Current defense rating: {rating}")
    
    # Test recommendations
    recommendations = await raid_analysis.get_raid_recommendations()
    print(f"\nRecommendations:")
    for rec in recommendations:
        print(f"- {rec}")
    
    # Test cheapest raid method
    cheapest = await raid_analysis.get_cheapest_raid_method()
    print(f"\nCheapest raid method: {cheapest}")
    
    # Generate full report
    report = await raid_analysis.generate_defense_report()
    print(f"\n{report}")
    
    await interface.close()

if __name__ == "__main__":
    asyncio.run(test_raid_analysis_integration())

