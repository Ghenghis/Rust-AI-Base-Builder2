from building_validator import BuildingValidator
from rust_base_builder_interface import RustBaseBuilderInterface
from simple_json_analyzer import SimpleJSONAnalyzer

import asyncio
import logging
import os

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_json_pattern_validation():
    """Test building validation against JSON patterns"""
    
    print("🏗️ JSON PATTERN VALIDATION TEST")
    print("=" * 60)
    
    # Initialize interface
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect to the application
        print("🔌 Connecting to Rust Base Builder...")
        await interface.connect()
        print("✅ Connected successfully")
        
        # Initialize analyzer
        analyzer = SimpleJSONAnalyzer()
        
        # Test 1: Analyze available JSON bases
        print("\n🧪 TEST 1: Analyzing JSON Base Patterns")
        print("-" * 40)
        
        json_files = []
        if os.path.exists("Bases"):
            json_files = [f for f in os.listdir("Bases") if f.endswith('.json')]
        
        if not json_files:
            print("❌ No JSON base files found in Bases/ directory")
            return
        
        print(f"📁 Found {len(json_files)} JSON base files")
        
        # Analyze each JSON file
        successful_analyses = []
        for json_file in json_files[:5]:  # Test first 5 files
            print(f"\n🔍 Analyzing {json_file}")
            analysis = analyzer.analyze_json_base(os.path.join("Bases", json_file))
            
            if analysis:
                print(f"✅ Analysis successful!")
                print(f"📊 Components: {analysis.get('total_components', 0)}")
                print(f"🏗️ Type: {analysis.get('base_type', 'unknown')}")
                print(f"🧱 Types: {analysis.get('components_by_type', {})}")
                
                # Show building sequence
                sequence = analysis.get('building_sequence', [])
                print(f"📋 Building steps: {len(sequence)}")
                for i, step in enumerate(sequence[:3]):  # Show first 3 steps
                    print(f"  {i+1}. {step['type']} - {step['count']} items")
                
                successful_analyses.append((json_file, analysis))
            else:
                print("❌ Analysis failed")
        
        if not successful_analyses:
            print("❌ No JSON files could be analyzed")
            return
        
        # Test 2: Build a base following JSON pattern
        print("\n🧪 TEST 2: Building Following JSON Pattern")
        print("-" * 40)
        
        # Use the first successful analysis
        json_file, analysis = successful_analyses[0]
        print(f"🔨 Building base following pattern from {json_file}")
        
        # Clear existing base
        await interface.clear_existing_base()
        
        # Build following the JSON pattern
        validator = BuildingValidator()
        building_sequence = analysis.get('building_sequence', [])
        
        for step in building_sequence:
            step_type = step['type']
            components = step['components']
            
            print(f"📌 Building {step_type} ({len(components)} items)...")
            
            for i, component in enumerate(components[:5]):  # Limit to first 5 items per type
                prefab = component['prefab']
                position = component['position']
                rotation = component['rotation']
                grade = component['grade']
                
                # Map prefab to model name
                model_name = analyzer.prefab_mapping.get(prefab, "unknown")
                if model_name == "unknown":
                    # Try to extract model name from prefab
                    if "wall" in prefab.lower():
                        model_name = "stone wall (low)"
                    elif "foundation" in prefab.lower():
                        model_name = "stone foundation square (low)"
                    elif "doorway" in prefab.lower():
                        model_name = "stone doorway"
                    elif "floor" in prefab.lower():
                        model_name = "stone ceiling (low)"
                    else:
                        continue  # Skip unknown components
                
                # Convert coordinates (simplified)
                x, y, z = position
                rot_y = rotation[1] if len(rotation) > 1 else 0
                
                # Select and place the component
                await interface.select_model(model_name)
                success = await interface.place_model_at_position(x, y, z)
                if success:
                    validator.log_placement(model_name, x, y, z, rot_y, "stone")
                    print(f"  ✅ Placed {model_name} at ({x:.1f}, {y:.1f}, {z:.1f})")
                else:
                    print(f"  ❌ Failed to place {model_name}")
                
                await interface.wait_for_placement()
                
                await asyncio.sleep(0.2)  # Small delay between placements
            
            print(f"✅ Completed {step_type} placement")
            await asyncio.sleep(0.5)  # Delay between steps
        
        # Test 3: Validate the built base
        print("\n🧪 TEST 3: Validating Built Base")
        print("-" * 40)
        
        # Get build cost
        cost = await interface.get_build_cost()
        print(f"💰 Build cost: {cost}")
        
        # Generate validation report
        report = validator.generate_validation_report()
        print("\n📊 VALIDATION REPORT:")
        print(report)
        
        # Test 4: Compare with random building
        print("\n🧪 TEST 4: Comparing with Random Building")
        print("-" * 40)
        
        # Clear and build randomly
        await interface.clear_existing_base()
        
        # Build a simple random base
        random_components = [
            ("stone foundation square (low)", 0, 0, 0, 0),
            ("stone foundation square (low)", 2, 0, 0, 0),
            ("stone wall (low)", 1, 0, 1, 0),
            ("stone wall (low)", 1, 0, 1, 90),
            ("stone doorway", 1, 0, 1, 0),
            ("tool cupboard", 1, 0.5, 1, 0)
        ]
        
        print("🎲 Building random base...")
        random_validator = BuildingValidator()
        
        for model_name, x, y, z, rotation in random_components:
            await interface.select_model(model_name)
            await interface.place_model_at_position(x, y, z)
            await interface.wait_for_placement()
            random_validator.log_placement(model_name, x, y, z, rotation, "stone")
            await asyncio.sleep(0.3)
        
        random_cost = await interface.get_build_cost()
        print(f"💰 Random build cost: {random_cost}")
        
        # Generate random build validation report
        random_report = random_validator.generate_validation_report()
        print("\n📊 RANDOM BUILD VALIDATION:")
        print(random_report)
        
        # Test 5: Pattern analysis summary
        print("\n🧪 TEST 5: Pattern Analysis Summary")
        print("-" * 40)
        
        print("📊 JSON Base Analysis Summary:")
        for json_file, analysis in successful_analyses:
            print(f"  {json_file}:")
            print(f"    - Components: {analysis.get('total_components', 0)}")
            print(f"    - Type: {analysis.get('base_type', 'unknown')}")
            print(f"    - Main components: {analysis.get('components_by_type', {})}")
        
        print("\n✅ All JSON pattern validation tests completed!")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.error(f"Test error: {e}")
    
    finally:
        # Close the interface
        await interface.close()
        print("\n🔌 Interface closed")

if __name__ == "__main__":
    asyncio.run(test_json_pattern_validation())
