from building_validator import BuildingValidator
from rust_base_builder_interface import RustBaseBuilderInterface
from rust_building_sequence import RustBuildingSequence

import asyncio
import logging
import json
import os

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_rust_building_validation():
    """Test Rust building sequence with comprehensive validation"""
    
    print("🏗️ RUST BASE BUILDING VALIDATION TEST")
    print("=" * 60)
    
    # Initialize interface
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect to the application
        print("🔌 Connecting to Rust Base Builder...")
        await interface.connect()
        print("✅ Connected successfully")
        
        # Test 1: Basic 2x1 starter base with validation
        print("\n🧪 TEST 1: Basic 2x1 Starter Base")
        print("-" * 40)
        
        builder = RustBuildingSequence(interface)
        success = await builder.build_proper_rust_base("2x1_starter")
        
        if success:
            print("✅ 2x1 starter base built successfully")
            
            # Get build cost
            cost = await interface.get_build_cost()
            print(f"💰 Build cost: {cost}")
            
            # Get validation report
            report = builder.get_validation_report()
            print("\n📊 VALIDATION REPORT:")
            print(report)
        else:
            print("❌ Failed to build 2x1 starter base")
        
        # Wait a bit before next test
        await asyncio.sleep(2)
        
        # Test 2: 2x2 clan base with validation
        print("\n🧪 TEST 2: 2x2 Clan Base")
        print("-" * 40)
        
        builder2 = RustBuildingSequence(interface)
        success2 = await builder2.build_proper_rust_base("2x2_clan")
        
        if success2:
            print("✅ 2x2 clan base built successfully")
            
            # Get build cost
            cost2 = await interface.get_build_cost()
            print(f"💰 Build cost: {cost2}")
            
            # Get validation report
            report2 = builder2.get_validation_report()
            print("\n📊 VALIDATION REPORT:")
            print(report2)
        else:
            print("❌ Failed to build 2x2 clan base")
        
        # Test 3: Validate against JSON base (if available)
        print("\n🧪 TEST 3: JSON Base Validation")
        print("-" * 40)
        
        # Look for JSON base files
        json_files = []
        if os.path.exists("Bases"):
            json_files = [f for f in os.listdir("Bases") if f.endswith('.json')]
        
        if json_files:
            print(f"📁 Found {len(json_files)} JSON base files:")
            for json_file in json_files[:3]:  # Show first 3
                print(f"  - {json_file}")
            
            # Test with first JSON file
            json_path = os.path.join("Bases", json_files[0])
            print(f"\n🔍 Testing against: {json_files[0]}")
            
            try:
                # Load JSON base for validation
                with open(json_path, 'r') as f:
                    json_data = json.load(f)
                
                print(f"📊 JSON base contains {len(json_data.get('items', []))} items")
                
                # Create validator with JSON base
                validator = BuildingValidator(json_path)
                
                # Simulate some placements based on JSON
                items = json_data.get('items', [])[:10]  # Take first 10 items
                for i, item in enumerate(items):
                    prefab_name = item.get('prefabName', '')
                    position = item.get('position', [0, 0, 0])
                    rotation = item.get('rotation', [0, 0, 0])
                    grade = item.get('grade', 'twig')
                    
                    # Convert prefab name to model name (simplified)
                    model_name = prefab_name.replace('_', ' ').title()
                    
                    # Log the placement
                    validator.log_placement(
                        model_name, 
                        position[0], position[1], position[2], 
                        rotation[0], grade
                    )
                
                # Generate validation report
                report = validator.generate_validation_report()
                print("\n📊 JSON VALIDATION REPORT:")
                print(report)
                
            except Exception as e:
                print(f"❌ Error testing JSON base: {e}")
        else:
            print("⚠️ No JSON base files found in Bases/ directory")
        
        # Test 4: Building sequence validation
        print("\n🧪 TEST 4: Building Sequence Validation")
        print("-" * 40)
        
        # Test the validator directly
        validator = BuildingValidator()
        
        # Simulate a proper building sequence
        print("📝 Simulating proper building sequence...")
        
        # Step 1: Foundations
        validator.log_placement("stone foundation square (low)", 0, 0, 0, 0, "stone")
        validator.log_placement("stone foundation square (low)", 1, 0, 0, 0, "stone")
        
        # Step 2: Tool Cupboard
        validator.log_placement("tool cupboard", 0.5, 0.5, 1, 0, "stone")
        
        # Step 3: Walls
        validator.log_placement("stone wall (low)", 0, 0, 1, 0, "stone")
        validator.log_placement("stone wall (low)", 1, 0, 1, 0, "stone")
        validator.log_placement("stone wall (low)", 0, 0, 1, 90, "stone")
        validator.log_placement("stone wall (low)", 1, 0, 1, 90, "stone")
        
        # Step 4: Doorways
        validator.log_placement("stone doorway", 0.5, 0, 1, 0, "stone")
        
        # Step 5: Ceiling
        validator.log_placement("stone ceiling (low)", 0, 0, 2, 0, "stone")
        
        # Step 6: Doors (airlock)
        validator.log_placement("stone door", 0.5, 0, 1, 0, "stone")
        validator.log_placement("stone door", 0.5, 0.5, 1, 0, "stone")
        
        # Step 7: Crafting
        validator.log_placement("furnace", 0.2, 0.2, 1, 0, "stone")
        validator.log_placement("workbench", 0.8, 0.2, 1, 0, "stone")
        
        # Step 8: Storage
        validator.log_placement("small box", 0.2, 0.8, 1, 0, "stone")
        validator.log_placement("large box", 0.8, 0.8, 1, 0, "stone")
        
        # Generate validation report
        report = validator.generate_validation_report()
        print("\n📊 SEQUENCE VALIDATION REPORT:")
        print(report)
        
        print("\n✅ All validation tests completed!")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.error(f"Test error: {e}")
    
    finally:
        # Close the interface
        await interface.close()
        print("\n🔌 Interface closed")

if __name__ == "__main__":
    asyncio.run(test_rust_building_validation())
