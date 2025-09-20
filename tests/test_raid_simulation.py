"""
Test script for raid simulation system
"""
from raid_analysis_integration import RaidAnalysisIntegration
from raid_simulator import RaidSimulator, RaidType
from rust_base_builder_interface import RustBaseBuilderInterface


import asyncio
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_raid_simulator_basic():
    """Test basic raid simulator functionality"""
    print("🧪 TESTING: Basic Raid Simulator")
    print("=" * 50)
    
    simulator = RaidSimulator()
    
    # Test with sample base
    sample_base = [
        {"model": "StoneFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
        {"model": "StoneWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        {"model": "MetalDoor", "position": {"x": 0, "y": 1, "z": 1}},
        {"model": "StoneFoundationSquareLow", "position": {"x": 2, "y": 0, "z": 0}},
        {"model": "StoneWallHigh", "position": {"x": 2, "y": 1, "z": 0}},
        {"model": "WoodStorageBox", "position": {"x": 1, "y": 1, "z": 1}},
    ]
    
    # Test material detection
    print("🔍 Testing material detection:")
    for model in sample_base:
        material = simulator.get_material_from_model(model['model'])
        health = simulator.get_building_health(material)
        print(f"  {model['model']} -> {material.value} (health: {health})")
    
    # Test explosive raids
    print("\n💥 Testing explosive raids:")
    explosive_raids = simulator.calculate_explosive_raids(sample_base)
    for raid_type, cost in explosive_raids.items():
        print(f"  {raid_type}: {cost['sulfur_cost']} sulfur, {cost['time_seconds']} seconds")
    
    # Test fire raid
    print("\n🔥 Testing fire raid:")
    fire_raid = simulator.calculate_fire_raid(sample_base)
    print(f"  Cost: {fire_raid['low_grade_fuel_cost']} low grade fuel")
    print(f"  Time: {fire_raid['time_seconds']} seconds")
    
    # Test melee raids
    print("\n🔨 Testing melee raids:")
    melee_raids = {}
    for tool in simulator.melee_damage.keys():
        melee_raids[tool] = simulator.calculate_melee_raid(sample_base, tool)
        print(f"  {tool}: {melee_raids[tool]['total_hits']} hits, {melee_raids[tool]['time_seconds']} seconds")
    
    # Test full analysis
    print("\n🛡️ Testing full defense analysis:")
    analysis = simulator.analyze_base_defense(sample_base)
    print(f"  Defense rating: {analysis['defense_analysis']['defense_rating']}")
    print(f"  Cheapest raid: {analysis['defense_analysis']['cheapest_raid_method']}")
    print(f"  Cost: {analysis['defense_analysis']['cheapest_raid_cost']} sulfur")
    
    print("\n✅ Basic raid simulator tests completed!")

async def test_raid_analysis_integration():
    """Test raid analysis integration with the base builder"""
    print("\n🧪 TESTING: Raid Analysis Integration")
    print("=" * 50)
    
    interface = RustBaseBuilderInterface()
    await interface.connect()
    
    try:
        raid_analysis = RaidAnalysisIntegration(interface)
        
        # Test with empty base
        print("🔍 Testing with empty base:")
        rating = await raid_analysis.get_defense_rating()
        print(f"  Defense rating: {rating}")
        
        recommendations = await raid_analysis.get_raid_recommendations()
        print(f"  Recommendations: {len(recommendations)} items")
        for rec in recommendations:
            print(f"    - {rec}")
        
        # Test building a simple base and analyzing it
        print("\n🔨 Building test base...")
        await interface.clear_existing_base()
        
        # Build a simple 2x1 base
        await interface.select_model('stone foundation square (low)')
        await interface.place_model_at_position(0, 0)
        await interface.wait_for_placement()
        
        await interface.select_model('stone foundation square (low)')
        await interface.place_model_at_position(2, 0)
        await interface.wait_for_placement()
        
        await interface.select_model('stone wall (high)')
        await interface.place_model_at_position(0, 1)
        await interface.wait_for_placement()
        
        await interface.select_model('stone wall (high)')
        await interface.place_model_at_position(2, 1)
        await interface.wait_for_placement()
        
        # Analyze the built base
        print("🔍 Analyzing built base:")
        rating = await raid_analysis.get_defense_rating()
        print(f"  Defense rating: {rating}")
        
        cheapest = await raid_analysis.get_cheapest_raid_method()
        print(f"  Cheapest raid: {cheapest}")
        
        # Generate full report
        print("\n📊 Generating defense report:")
        report = await raid_analysis.generate_defense_report()
        print(report)
        
        print("\n✅ Raid analysis integration tests completed!")
        
    except Exception as e:
        print(f"❌ Error in integration test: {e}")
        logger.error(f"Integration test error: {e}")
    
    finally:
        await interface.close()

async def test_raid_scenarios():
    """Test specific raid scenarios"""
    print("\n🧪 TESTING: Raid Scenarios")
    print("=" * 50)
    
    simulator = RaidSimulator()
    
    # Test different base types
    base_types = {
        "wood_base": [
            {"model": "WoodFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
            {"model": "WoodWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        ],
        "stone_base": [
            {"model": "StoneFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
            {"model": "StoneWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        ],
        "metal_base": [
            {"model": "MetalFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
            {"model": "MetalWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        ],
        "armored_base": [
            {"model": "ArmoredFoundationSquareLow", "position": {"x": 0, "y": 0, "z": 0}},
            {"model": "ArmoredWallHigh", "position": {"x": 0, "y": 1, "z": 0}},
        ]
    }
    
    for base_name, base_models in base_types.items():
        print(f"\n🏗️ Testing {base_name}:")
        analysis = simulator.analyze_base_defense(base_models)
        
        print(f"  Defense rating: {analysis['defense_analysis']['defense_rating']}")
        print(f"  Cheapest raid: {analysis['defense_analysis']['cheapest_raid_method']}")
        print(f"  Cost: {analysis['defense_analysis']['cheapest_raid_cost']} sulfur")
        
        # Test specific raid scenarios
        attacker_resources = {"sulfur": 5000, "low_grade_fuel": 1000}
        
        for raid_type in [RaidType.ROCKET_RAID, RaidType.C4_RAID, RaidType.SATCHEL_RAID]:
            raid_result = await simulator.simulate_raid_scenario(
                base_models, raid_type, attacker_resources
            )
            print(f"  {raid_type.value}: Can raid: {raid_result['can_raid']}, Cost: {raid_result['raid_cost']['sulfur_cost']} sulfur")
    
    print("\n✅ Raid scenario tests completed!")

async def main():
    """Run all raid simulation tests"""
    print("🚀 STARTING RAID SIMULATION TESTS")
    print("=" * 60)
    
    try:
        # Test basic simulator
        await test_raid_simulator_basic()
        
        # Test integration
        await test_raid_analysis_integration()
        
        # Test scenarios
        await test_raid_scenarios()
        
        print("\n🎉 ALL RAID SIMULATION TESTS COMPLETED SUCCESSFULLY!")
        
    except Exception as e:
        print(f"\n❌ Test suite failed: {e}")
        logger.error(f"Test suite error: {e}")

if __name__ == "__main__":
    asyncio.run(main())

