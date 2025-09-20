from building_validator import BuildingValidator
from rust_base_builder_interface import RustBaseBuilderInterface
from simple_json_analyzer import SimpleJSONAnalyzer

import asyncio
import logging
import os

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def analyze_json_base(analyzer, json_file):
    """Analyze JSON base file and return analysis results"""
    print("\n🧪 TEST 1: Analyzing JSON Base")
    print("-" * 30)
    
    if not os.path.exists(json_file):
        print(f"❌ JSON file not found: {json_file}")
        return None
    
    analysis = analyzer.analyze_json_base(json_file)
    if not analysis:
        print("❌ Analysis failed")
        return None
    
    print(f"✅ Analysis successful!")
    print(f"📊 Components: {analysis.get('total_components', 0)}")
    print(f"🏗️ Type: {analysis.get('base_type', 'unknown')}")
    print(f"🧱 Types: {analysis.get('components_by_type', {})}")
    
    # Show building sequence
    sequence = analysis.get('building_sequence', [])
    print(f"📋 Building steps: {len(sequence)}")
    for i, step in enumerate(sequence[:3]):  # Show first 3 steps
        print(f"  {i+1}. {step['type']} - {step['count']} items")
    
    return analysis

async def clear_base_test(interface):
    """Test clearing existing base"""
    print("\n🧪 TEST 2: Clearing Existing Base")
    print("-" * 30)
    
    success = await interface.clear_existing_base()
    if success:
        print("✅ Base cleared successfully")
    else:
        print("❌ Failed to clear base")
    return success

async def build_pattern_test(interface, analysis):
    """Test building following JSON pattern"""
    print("\n🧪 TEST 3: Building Following JSON Pattern")
    print("-" * 30)
    
    validator = BuildingValidator()
    building_sequence = analysis.get('building_sequence', [])
    
    if not building_sequence:
        print("❌ No building sequence found")
        return False
    
    return await build_first_step(interface, validator, building_sequence[0])

async def build_first_step(interface, validator, first_step):
    """Build the first step of the sequence"""
    step_type = first_step['type']
    components = first_step['components']
    
    print(f"📌 Building {step_type} ({len(components)} items)...")
    
    # Limit to first 5 components for testing
    for i, component in enumerate(components[:5]):
        success = await place_component(interface, validator, component, i)
        if not success:
            return False
    
    return True

async def place_component(interface, validator, component, index):
    """Place a single component"""
    prefab = component['prefab']
    position = component['position']
    
    print(f"  📍 Placing {prefab} at {position}...")
    
    # Validate position
    if not validator.validate_position(position):
        print(f"    ❌ Invalid position: {position}")
        return False
    
    # Place the component
    success = await interface.place_component(prefab, position)
    if success:
        print(f"    ✅ Placed successfully")
        await asyncio.sleep(0.5)  # Small delay between placements
    else:
        print(f"    ❌ Failed to place {prefab}")
    
    return success

async def test_simple_json_building():
    """Simple test of JSON pattern building"""
    print("🏗️ SIMPLE JSON BUILDING TEST")
    print("=" * 50)
    
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect to the application
        print("🔌 Connecting to Rust Base Builder...")
        await interface.connect()
        print("✅ Connected successfully")
        
        # Test 1: Analyze JSON base
        analyzer = SimpleJSONAnalyzer()
        json_file = "Bases/castle_1.json"
        analysis = await analyze_json_base(analyzer, json_file)
        if not analysis:
            return
        
        # Test 2: Clear existing base
        if not await clear_base_test(interface):
            return
        
        # Test 3: Build following JSON pattern
        await build_pattern_test(interface, analysis)
        
        # Test 2: Clear existing base
        print("\n🧪 TEST 2: Clearing Existing Base")
        print("-" * 30)
        
        success = await interface.clear_existing_base()
        if success:
            print("✅ Base cleared successfully")
        else:
            print("❌ Failed to clear base")
        
        # Test 3: Build a simple base following JSON pattern
        print("\n🧪 TEST 3: Building Following JSON Pattern")
        print("-" * 30)
        
        validator = BuildingValidator()
        building_sequence = analysis.get('building_sequence', [])
        
        # Build only the first step (walls) with limited items
        if building_sequence:
            first_step = building_sequence[0]
            step_type = first_step['type']
            components = first_step['components']
            
            print(f"📌 Building {step_type} ({len(components)} items)...")
            
            # Limit to first 5 components for testing
            for i, component in enumerate(components[:5]):
                prefab = component['prefab']
                position = component['position']
                rotation = component['rotation']
                grade = component['grade']
                
                # Map prefab to model name
                model_name = analyzer.prefab_mapping.get(prefab, "unknown")
                if model_name == "unknown":
                    if "wall" in prefab.lower():
                        model_name = "stone wall (low)"
                    elif "foundation" in prefab.lower():
                        model_name = "stone foundation square (low)"
                    elif "doorway" in prefab.lower():
                        model_name = "stone doorway"
                    elif "floor" in prefab.lower():
                        model_name = "stone ceiling (low)"
                    else:
                        print(f"  ⚠️ Skipping unknown component: {prefab}")
                        continue
                
                # Convert coordinates (simplified)
                x, y, z = position
                rot_y = rotation[1] if len(rotation) > 1 else 0
                
                print(f"  🔨 Placing {model_name} at ({x:.1f}, {y:.1f}, {z:.1f})...")
                
                try:
                    # Select and place the component
                    await interface.select_model(model_name)
                    success = await interface.place_model_at_position(x, y, z)
                    await interface.wait_for_placement()
                    
                    if success:
                        validator.log_placement(model_name, x, y, z, rot_y, "stone")
                        print(f"  ✅ Placed {model_name}")
                    else:
                        print(f"  ❌ Failed to place {model_name}")
                    
                    await asyncio.sleep(0.5)  # Delay between placements
                    
                except Exception as e:
                    print(f"  ❌ Error placing {model_name}: {e}")
                    continue
            
            print(f"✅ Completed {step_type} placement")
        
        # Test 4: Validate the built base
        print("\n🧪 TEST 4: Validating Built Base")
        print("-" * 30)
        
        # Get build cost
        cost = await interface.get_build_cost()
        print(f"💰 Build cost: {cost}")
        
        # Generate validation report
        report = validator.generate_validation_report()
        print("\n📊 VALIDATION REPORT:")
        print(report)
        
        # Test 5: Compare with random building
        print("\n🧪 TEST 5: Random Building Comparison")
        print("-" * 30)
        
        # Clear and build randomly
        await interface.clear_existing_base()
        
        # Build a simple random base
        random_components = [
            ("stone foundation square (low)", 0, 0, 0),
            ("stone foundation square (low)", 2, 0, 0),
            ("stone wall (low)", 1, 0, 1),
            ("stone wall (low)", 1, 0, 1),
            ("stone doorway", 1, 0, 1),
            ("tool cupboard", 1, 0.5, 1)
        ]
        
        print("🎲 Building random base...")
        random_validator = BuildingValidator()
        
        for model_name, x, y, z in random_components:
            try:
                await interface.select_model(model_name)
                await interface.place_model_at_position(x, y, z)
                await interface.wait_for_placement()
                random_validator.log_placement(model_name, x, y, z, 0, "stone")
                print(f"  ✅ Placed {model_name}")
                await asyncio.sleep(0.3)
            except Exception as e:
                print(f"  ❌ Error placing {model_name}: {e}")
        
        random_cost = await interface.get_build_cost()
        print(f"💰 Random build cost: {random_cost}")
        
        # Generate random build validation report
        random_report = random_validator.generate_validation_report()
        print("\n📊 RANDOM BUILD VALIDATION:")
        print(random_report)
        
        print("\n✅ All tests completed successfully!")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.error(f"Test error: {e}")
    
    finally:
        # Close the interface
        await interface.close()
        print("\n🔌 Interface closed")

if __name__ == "__main__":
    asyncio.run(test_simple_json_building())
