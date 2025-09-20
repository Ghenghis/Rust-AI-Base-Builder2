        from building_validator import BuildingValidator
from json_base_analyzer import JSONBaseAnalyzer
from json_pattern_builder import JSONPatternBuilder
from rust_base_builder_interface import RustBaseBuilderInterface

import asyncio
import logging
import os

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_json_pattern_building():
    """Test building bases following exact JSON patterns"""
    
    print("🏗️ JSON PATTERN BUILDING VALIDATION TEST")
    print("=" * 60)
    
    # Initialize interface
    interface = RustBaseBuilderInterface()
    
    try:
        # Connect to the application
        print("🔌 Connecting to Rust Base Builder...")
        await interface.connect()
        print("✅ Connected successfully")
        
        # Initialize JSON pattern builder
        builder = JSONPatternBuilder(interface)
        
        # Test 1: Analyze available JSON bases
        print("\n🧪 TEST 1: Analyzing Available JSON Bases")
        print("-" * 40)
        
        json_files = []
        if os.path.exists("Bases"):
            json_files = [f for f in os.listdir("Bases") if f.endswith('.json')]
        
        if not json_files:
            print("❌ No JSON base files found in Bases/ directory")
            return
        
        print(f"📁 Found {len(json_files)} JSON base files:")
        for json_file in json_files[:5]:  # Show first 5
            print(f"  - {json_file}")
        
        # Test 2: Analyze a specific JSON base
        print("\n🧪 TEST 2: Analyzing JSON Base Pattern")
        print("-" * 40)
        
        test_json = os.path.join("Bases", json_files[0])
        print(f"🔍 Analyzing: {test_json}")
        
        analyzer = JSONBaseAnalyzer()
        analysis = analyzer.analyze_json_base(test_json)
        
        if analysis:
            print(f"✅ Analysis successful!")
            print(f"📊 Total components: {analysis.get('total_components', 0)}")
            print(f"🏗️ Base type: {analysis.get('base_type', 'unknown')}")
            print(f"🧱 Components by type: {analysis.get('components_by_type', {})}")
            
            # Show building sequence
            building_sequence = analysis.get('building_sequence', [])
            print(f"\n📋 Building sequence ({len(building_sequence)} steps):")
            for i, step in enumerate(building_sequence[:10]):  # Show first 10 steps
                print(f"  {i+1}. {step['type']} - {step['prefab']}")
            
            if len(building_sequence) > 10:
                print(f"  ... and {len(building_sequence) - 10} more steps")
        else:
            print("❌ Failed to analyze JSON base")
            return
        
        # Test 3: Build from JSON pattern (simplified version)
        print("\n🧪 TEST 3: Building from JSON Pattern")
        print("-" * 40)
        
        # Try to build a simplified version of the base
        print("🔨 Attempting to build from JSON pattern...")
        
        # For testing, we'll build a simplified version
        # In a real implementation, this would follow the exact JSON pattern
        success = await builder.build_from_json(test_json, "test_base")
        
        if success:
            print("✅ JSON pattern building successful!")
            
            # Get build cost
            cost = await interface.get_build_cost()
            print(f"💰 Build cost: {cost}")
            
            # Get validation report
            report = builder.get_validation_report()
            print("\n📊 VALIDATION REPORT:")
            print(report)
        else:
            print("❌ JSON pattern building failed")
        
        # Test 4: Compare with random building
        print("\n🧪 TEST 4: Comparing with Random Building")
        print("-" * 40)
        
        print("🔀 Testing random vs pattern-based building...")
        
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
        for model_name, x, y, z, rotation in random_components:
            await interface.place_model(model_name, x, y, z, rotation)
            await asyncio.sleep(0.3)
        
        random_cost = await interface.get_build_cost()
        print(f"💰 Random build cost: {random_cost}")
        
        # Test 5: Pattern validation
        print("\n🧪 TEST 5: Pattern Validation")
        print("-" * 40)
        
        print("🔍 Validating building patterns...")
        
        # Create a validator for the random build
        validator = BuildingValidator()
        
        # Log the random placements
        for i, (model_name, x, y, z, rotation) in enumerate(random_components):
            validator.log_placement(model_name, x, y, z, rotation, "stone")
        
        # Generate validation report
        report = validator.generate_validation_report()
        print("\n📊 RANDOM BUILD VALIDATION:")
        print(report)
        
        print("\n✅ All JSON pattern building tests completed!")
        
    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        logger.error(f"Test error: {e}")
    
    finally:
        # Close the interface
        await interface.close()
        print("\n🔌 Interface closed")

async def test_json_analysis_only():
    """Test just the JSON analysis without building"""
    print("🔍 JSON BASE ANALYSIS TEST")
    print("=" * 40)
    
    analyzer = JSONBaseAnalyzer()
    
    # Test with multiple JSON files
    json_files = [
        "Bases/fort_1.json",
        "Bases/castle_1.json", 
        "Bases/bestbase.json"
    ]
    
    for json_file in json_files:
        if os.path.exists(json_file):
            print(f"\n📊 Analyzing {json_file}")
            print("-" * 30)
            
            analysis = analyzer.analyze_json_base(json_file)
            
            if analysis:
                print(f"✅ Components: {analysis.get('total_components', 0)}")
                print(f"🏗️ Type: {analysis.get('base_type', 'unknown')}")
                print(f"🧱 Types: {analysis.get('components_by_type', {})}")
                
                # Show foundation pattern
                foundation_pattern = analysis.get('foundation_pattern', {})
                if foundation_pattern:
                    print(f"🏗️ Foundations: {foundation_pattern.get('count', 0)} ({foundation_pattern.get('shape', 'unknown')})")
                
                # Show wall pattern
                wall_pattern = analysis.get('wall_pattern', {})
                if wall_pattern:
                    print(f"🧱 Walls: {wall_pattern.get('count', 0)}")
                
                # Show airlock pattern
                airlock_pattern = analysis.get('airlock_pattern', {})
                if airlock_pattern:
                    print(f"🔒 Airlock: {airlock_pattern.get('airlock_groups', 0)} groups")
            else:
                print("❌ Analysis failed")
        else:
            print(f"⚠️ File not found: {json_file}")

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "analyze":
        asyncio.run(test_json_analysis_only())
    else:
        asyncio.run(test_json_pattern_building())
