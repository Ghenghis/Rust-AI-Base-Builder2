"""
Test Different Base Types - 2x2, 3x3, and Complex Layouts
=========================================================
"""

import asyncio
import logging
from typing import Dict, Any, List, Tuple

# Configure logging for tests
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

def _setup_test_environment():
    """Set up test environment with proper configuration"""
    # Set up event loop
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    
    return loop

def _create_test_base_data():
    """Create test base data following Rust building guidelines"""
    return {
        "base_type": "2x2_starter",
        "materials": ["stone", "metal"],
        "layout": {
            "foundation": [(0, 0), (0, 1), (1, 0), (1, 1)],
            "walls": [(0, 0), (0, 1), (1, 0), (1, 1)],
            "doors": [(0, 0)],
            "roof": [(0, 0), (0, 1), (1, 0), (1, 1)]
        }
    }

def _create_test_base_config(base_type="simple"):
    """Create test base configuration"""
    configs = {
        "simple": {"size": "2x2", "materials": ["stone"], "features": ["basic"]},
        "advanced": {"size": "3x3", "materials": ["stone", "metal"], "features": ["honeycomb", "airlocks"]}
    }
    return configs.get(base_type, configs["simple"])

async def _setup_test_builder():
    """Set up AI builder for testing"""
    try:
        from ai_builder import RustBaseBuilderAI
        builder = RustBaseBuilderAI()
        return builder
    except ImportError:
        return None

async def _cleanup_test_session():
    """Clean up after test session"""
    # Cleanup logic here
    pass

def _log_test_step(step_name, details=""):
    """Log test step with formatting"""
    print(f" {step_name}: {details}")

async def _wait_for_build_completion(builder, timeout=30):
    """Wait for build completion with timeout"""
    try:
        await asyncio.wait_for(builder.wait_for_completion(), timeout=timeout)
        return True
    except asyncio.TimeoutError:
        return False



Tests the AI building functionality with various base configurations
and optimizes building timing and placement accuracy.
"""

import asyncio
from working_ai_builder import WorkingAIBuilder
import logging
from typing import Dict, List, Tuple, Any

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class AdvancedBaseBuilder(WorkingAIBuilder):
    """Extended builder for testing different base types"""
    
    def __init__(self):
        super().__init__()
        self.placement_accuracy_log = []
        
    async def build_2x2_base(self) -> Dict[str, Any]:
        """Build a 2x2 base with optimized placement"""
        logger.info("🏗️ Building 2x2 base...")
        
        try:
            if not await self.ensure_edit_mode():
                return {"status": "failed", "error": "Could not activate edit mode"}
            
            build_log = []
            
            # Place 4 foundations in 2x2 pattern
            foundation_positions = [
                (0, 0),      # Center
                (100, 0),    # Right
                (0, 100),    # Down
                (100, 100)   # Diagonal
            ]
            
            logger.info("Step 1: Placing 2x2 foundation grid...")
            if await self.select_model("stone foundation square (low)"):
                for i, (x_offset, y_offset) in enumerate(foundation_positions, 1):
                    logger.info(f"  Placing foundation {i}/4 at offset ({x_offset}, {y_offset})")
                    if await self.place_on_canvas(x_offset, y_offset):
                        await asyncio.sleep(0.8)  # Optimized timing
                        build_log.append(f"Foundation {i} placed successfully")
                    else:
                        build_log.append(f"Foundation {i} placement failed")
            
            # Place tool cupboard at center
            logger.info("Step 2: Placing central tool cupboard...")
            if await self.select_model("tool cupboard"):
                await self.place_on_canvas(50, 50)  # Center of 2x2
                await asyncio.sleep(0.5)
                build_log.append("Tool cupboard placed at center")
            
            # Place walls around perimeter
            logger.info("Step 3: Building perimeter walls...")
            wall_positions = [
                (-50, 0), (-50, 50), (-50, 100),     # Left wall
                (150, 0), (150, 50), (150, 100),     # Right wall
                (0, -50), (50, -50), (100, -50),     # Top wall
                (0, 150), (50, 150), (100, 150)      # Bottom wall
            ]
            
            if await self.select_model("stone wall (low)"):
                for i, (x_offset, y_offset) in enumerate(wall_positions, 1):
                    logger.info(f"  Placing wall {i}/{len(wall_positions)}")
                    await self.place_on_canvas(x_offset, y_offset)
                    await asyncio.sleep(0.3)  # Faster wall placement
                    build_log.append(f"Wall {i} placed")
            
            # Place doorway
            logger.info("Step 4: Adding entrance doorway...")
            if await self.select_model("stone doorway"):
                await self.place_on_canvas(50, -50)  # Front entrance
                await asyncio.sleep(0.5)
                build_log.append("Doorway placed")
            
            # Get final build cost
            final_cost = await self.get_build_cost()
            total_cost = sum(float(amount) if amount and amount != '0' else 0 for amount in final_cost.values())
            
            logger.info(f"✅ 2x2 base completed! Total cost: {total_cost}")
            
            return {
                "status": "success",
                "base_type": "2x2",
                "build_log": build_log,
                "final_cost": final_cost,
                "total_cost": total_cost
            }
            
        except Exception as e:
            logger.error(f"❌ 2x2 base build failed: {e}")
            return {"status": "failed", "error": str(e)}
    
    async def build_3x3_base(self) -> Dict[str, Any]:
        """Build a 3x3 clan base with advanced features"""
        logger.info("🏗️ Building 3x3 clan base...")
        
        try:
            if not await self.ensure_edit_mode():
                return {"status": "failed", "error": "Could not activate edit mode"}
            
            build_log = []
            
            # Place 9 foundations in 3x3 pattern
            foundation_positions = [
                (0, 0), (80, 0), (160, 0),        # Top row
                (0, 80), (80, 80), (160, 80),     # Middle row
                (0, 160), (80, 160), (160, 160)   # Bottom row
            ]
            
            logger.info("Step 1: Placing 3x3 foundation grid...")
            if await self.select_model("stone foundation square (low)"):
                for i, (x_offset, y_offset) in enumerate(foundation_positions, 1):
                    logger.info(f"  Placing foundation {i}/9 at offset ({x_offset}, {y_offset})")
                    if await self.place_on_canvas(x_offset, y_offset):
                        await asyncio.sleep(0.6)  # Optimized for larger base
                        build_log.append(f"Foundation {i} placed successfully")
                    else:
                        build_log.append(f"Foundation {i} placement failed")
            
            # Place tool cupboard at center
            logger.info("Step 2: Placing central tool cupboard...")
            if await self.select_model("tool cupboard"):
                await self.place_on_canvas(80, 80)  # Center of 3x3
                await asyncio.sleep(0.5)
                build_log.append("Tool cupboard placed at center")
            
            # Place essential crafting stations
            logger.info("Step 3: Adding crafting stations...")
            crafting_items = [
                ("workbench t3", 40, 40),
                ("furnace", 120, 40),
                ("large wood box", 40, 120),
                ("box", 120, 120)
            ]
            
            for item_name, x_pos, y_pos in crafting_items:
                if await self.select_model(item_name):
                    await self.place_on_canvas(x_pos, y_pos)
                    await asyncio.sleep(0.4)
                    build_log.append(f"{item_name} placed")
            
            # Build perimeter walls (simplified for demo)
            logger.info("Step 4: Building perimeter walls...")
            if await self.select_model("stone wall (low)"):
                # Just place a few key walls for demo
                key_walls = [
                    (-40, 80), (200, 80),  # Side walls
                    (80, -40), (80, 200)   # Front/back walls
                ]
                
                for x_pos, y_pos in key_walls:
                    await self.place_on_canvas(x_pos, y_pos)
                    await asyncio.sleep(0.3)
                    build_log.append("Perimeter wall placed")
            
            # Get final build cost
            final_cost = await self.get_build_cost()
            total_cost = sum(float(amount) if amount and amount != '0' else 0 for amount in final_cost.values())
            
            logger.info(f"✅ 3x3 clan base completed! Total cost: {total_cost}")
            
            return {
                "status": "success",
                "base_type": "3x3_clan",
                "build_log": build_log,
                "final_cost": final_cost,
                "total_cost": total_cost
            }
            
        except Exception as e:
            logger.error(f"❌ 3x3 base build failed: {e}")
            return {"status": "failed", "error": str(e)}
    
    async def build_complex_compound(self) -> Dict[str, Any]:
        """Build a complex compound with multiple buildings"""
        logger.info("🏗️ Building complex compound...")
        
        try:
            if not await self.ensure_edit_mode():
                return {"status": "failed", "error": "Could not activate edit mode"}
            
            build_log = []
            
            # Main building (2x2)
            logger.info("Step 1: Building main structure...")
            main_foundations = [(0, 0), (100, 0), (0, 100), (100, 100)]
            
            if await self.select_model("stone foundation square (low)"):
                for i, (x_offset, y_offset) in enumerate(main_foundations, 1):
                    await self.place_on_canvas(x_offset, y_offset)
                    await asyncio.sleep(0.5)
                    build_log.append(f"Main foundation {i} placed")
            
            # Secondary building (1x2)
            logger.info("Step 2: Building secondary structure...")
            secondary_foundations = [(200, 0), (300, 0)]
            
            if await self.select_model("stone foundation square (low)"):
                for i, (x_offset, y_offset) in enumerate(secondary_foundations, 1):
                    await self.place_on_canvas(x_offset, y_offset)
                    await asyncio.sleep(0.5)
                    build_log.append(f"Secondary foundation {i} placed")
            
            # Place multiple tool cupboards
            logger.info("Step 3: Placing tool cupboards...")
            tc_positions = [(50, 50), (250, 0)]
            
            if await self.select_model("tool cupboard"):
                for i, (x_pos, y_pos) in enumerate(tc_positions, 1):
                    await self.place_on_canvas(x_pos, y_pos)
                    await asyncio.sleep(0.5)
                    build_log.append(f"Tool cupboard {i} placed")
            
            # Add connecting walls
            logger.info("Step 4: Adding connecting elements...")
            if await self.select_model("stone wall (low)"):
                connecting_walls = [(150, 0), (150, 50)]
                for x_pos, y_pos in connecting_walls:
                    await self.place_on_canvas(x_pos, y_pos)
                    await asyncio.sleep(0.3)
                    build_log.append("Connecting wall placed")
            
            # Get final build cost
            final_cost = await self.get_build_cost()
            total_cost = sum(float(amount) if amount and amount != '0' else 0 for amount in final_cost.values())
            
            logger.info(f"✅ Complex compound completed! Total cost: {total_cost}")
            
            return {
                "status": "success",
                "base_type": "complex_compound",
                "build_log": build_log,
                "final_cost": final_cost,
                "total_cost": total_cost
            }
            
        except Exception as e:
            logger.error(f"❌ Complex compound build failed: {e}")
            return {"status": "failed", "error": str(e)}
    
    async def test_placement_accuracy(self) -> Dict[str, Any]:
        """Test and optimize placement accuracy"""
        logger.info("🎯 Testing placement accuracy...")
        
        try:
            if not await self.ensure_edit_mode():
                return {"status": "failed", "error": "Could not activate edit mode"}
            
            accuracy_results = []
            
            # Test precise placement at different positions
            test_positions = [
                (0, 0, "center"),
                (50, 50, "offset_small"),
                (100, 100, "offset_medium"),
                (-50, -50, "negative_offset"),
                (150, -75, "mixed_offset")
            ]
            
            if await self.select_model("stone foundation square (low)"):
                for x_offset, y_offset, description in test_positions:
                    logger.info(f"Testing placement at {description}: ({x_offset}, {y_offset})")
                    
                    # Record initial cost
                    initial_cost = await self.get_build_cost()
                    initial_total = sum(float(amount) if amount and amount != '0' else 0 for amount in initial_cost.values())
                    
                    # Attempt placement
                    placement_success = await self.place_on_canvas(x_offset, y_offset)
                    await asyncio.sleep(1)
                    
                    # Check if cost changed (indicating successful placement)
                    final_cost = await self.get_build_cost()
                    final_total = sum(float(amount) if amount and amount != '0' else 0 for amount in final_cost.values())
                    
                    cost_changed = final_total > initial_total
                    
                    accuracy_results.append({
                        "position": (x_offset, y_offset),
                        "description": description,
                        "placement_attempted": placement_success,
                        "cost_changed": cost_changed,
                        "success": placement_success and cost_changed
                    })
                    
                    logger.info(f"  Result: {'✅ Success' if cost_changed else '❌ Failed'}")
            
            # Calculate accuracy metrics
            total_tests = len(accuracy_results)
            successful_placements = sum(1 for result in accuracy_results if result["success"])
            accuracy_percentage = (successful_placements / total_tests) * 100 if total_tests > 0 else 0
            
            logger.info(f"🎯 Placement accuracy: {successful_placements}/{total_tests} ({accuracy_percentage:.1f}%)")
            
            return {
                "status": "success",
                "total_tests": total_tests,
                "successful_placements": successful_placements,
                "accuracy_percentage": accuracy_percentage,
                "detailed_results": accuracy_results
            }
            
        except Exception as e:
            logger.error(f"❌ Placement accuracy test failed: {e}")
            return {"status": "failed", "error": str(e)}

async def _run_simple_base_test(builder: AdvancedBaseBuilder) -> dict:
    """Run simple 1x1 base test"""
    print("\n🏠 Test 1: Simple 1x1 Base")
    simple_result = await builder.build_simple_base()
    await asyncio.sleep(3)
    return {"simple_1x1": {"success": simple_result}}

async def _run_2x2_base_test(builder: AdvancedBaseBuilder) -> dict:
    """Run 2x2 base test"""
    print("\n🏠 Test 2: 2x2 Base")
    result_2x2 = await builder.build_2x2_base()
    await asyncio.sleep(3)
    return {"2x2_base": result_2x2}

async def _run_3x3_base_test(builder: AdvancedBaseBuilder) -> dict:
    """Run 3x3 clan base test"""
    print("\n🏠 Test 3: 3x3 Clan Base")
    result_3x3 = await builder.build_3x3_base()
    await asyncio.sleep(3)
    return {"3x3_clan": result_3x3}

async def _run_complex_compound_test(builder: AdvancedBaseBuilder) -> dict:
    """Run complex compound test"""
    print("\n🏠 Test 4: Complex Compound")
    result_complex = await builder.build_complex_compound()
    await asyncio.sleep(3)
    return {"complex_compound": result_complex}

async def _run_placement_accuracy_test(builder: AdvancedBaseBuilder) -> dict:
    """Run placement accuracy test"""
    print("\n🎯 Test 5: Placement Accuracy")
    accuracy_result = await builder.test_placement_accuracy()
    return {"placement_accuracy": accuracy_result}

async def comprehensive_base_testing():
    """Run comprehensive testing of different base types"""
    print("🧪 COMPREHENSIVE BASE TYPE TESTING")
    print("=" * 50)
    
    builder = AdvancedBaseBuilder()
    test_results = {}
    
    try:
        # Connect to application
        if not await builder.connect(headless=False):
            print("❌ Could not connect to application")
            return
        
        # Run all tests
        test_results.update(await _run_simple_base_test(builder))
        test_results.update(await _run_2x2_base_test(builder))
        test_results.update(await _run_3x3_base_test(builder))
        test_results.update(await _run_complex_compound_test(builder))
        test_results.update(await _run_placement_accuracy_test(builder))
        
        # Generate summary report
        print("\n" + "=" * 50)
        print("📊 COMPREHENSIVE TEST RESULTS")
        print("=" * 50)
        
        for test_name, result in test_results.items():
            status = result.get("status", "unknown")
            if status == "success":
                print(f"✅ {test_name}: SUCCESS")
                if "total_cost" in result:
                    print(f"   💰 Build cost: {result['total_cost']}")
                if "accuracy_percentage" in result:
                    print(f"   🎯 Accuracy: {result['accuracy_percentage']:.1f}%")
            else:
                print(f"❌ {test_name}: FAILED")
                if "error" in result:
                    print(f"   Error: {result['error']}")
        
        # Overall success rate
        successful_tests = sum(1 for result in test_results.values() if result.get("status") == "success")
        total_tests = len(test_results)
        success_rate = (successful_tests / total_tests) * 100 if total_tests > 0 else 0
        
        print(f"\n🎯 Overall Success Rate: {successful_tests}/{total_tests} ({success_rate:.1f}%)")
        
        if success_rate >= 80:
            print("✅ EXCELLENT: AI building system is highly functional!")
        elif success_rate >= 60:
            print("⚠️ GOOD: AI building system works well with minor issues")
        else:
            print("❌ NEEDS IMPROVEMENT: AI building system requires optimization")
        
        await builder.close()
        return test_results
        
    except Exception as e:
        print(f"❌ Comprehensive testing failed: {e}")
        await builder.close()
        return test_results

if __name__ == "__main__":
    asyncio.run(comprehensive_base_testing())
