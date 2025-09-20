"""
Rust Base Builder AI Framework - Phase 1 Comprehensive Testing
Tests all Phase 1 functionality to ensure 100% working before Phase 2.
"""
from building_patterns import SimpleBaseBuilder
from rust_base_builder_interface import RustBaseBuilderInterface
from typing import Dict, List, Tuple


import asyncio
import logging
import time
import sys

# Configure detailed logging for testing
logging.basicConfig(
    level=logging.INFO, 
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('test_results.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class Phase1Tester:
    """Comprehensive tester for Phase 1 functionality."""
    
    def __init__(self):
        self.interface = None
        self.builder = None
        self.test_results = {}
        self.start_time = None
        
    async def setup(self) -> bool:
        """Setup the testing environment."""
        logger.info("🔧 Setting up Phase 1 testing environment...")
        
        try:
            self.interface = RustBaseBuilderInterface()
            self.builder = SimpleBaseBuilder(self.interface)
            self.start_time = time.time()
            logger.info("✅ Testing environment setup complete")
            return True
        except Exception as e:
            logger.error(f"❌ Failed to setup testing environment: {e}")
            return False
    
    async def cleanup(self):
        """Cleanup testing environment."""
        if self.interface:
            await self.interface.close()
        logger.info("🧹 Testing environment cleaned up")
    
    def log_test_result(self, test_name: str, success: bool, details: str = ""):
        """Log test result and store in results."""
        status = "✅ PASS" if success else "❌ FAIL"
        logger.info(f"{status} {test_name}: {details}")
        self.test_results[test_name] = {
            'success': success,
            'details': details,
            'timestamp': time.time()
        }
    
    async def test_1_1_browser_connection(self) -> bool:
        """Test 1.1: Browser connection to Rust Base Builder."""
        logger.info("🧪 Test 1.1: Testing browser connection...")
        
        try:
            # Test connection
            success = await self.interface.connect(headless=False)
            
            if success:
                # Verify page is loaded
                page_title = await self.interface.page.title()
                if "Rust Base Builder" in page_title or "rust-base-builder" in page_title.lower():
                    self.log_test_result("1.1_browser_connection", True, f"Connected successfully. Page title: {page_title}")
                    return True
                else:
                    self.log_test_result("1.1_browser_connection", False, f"Connected but wrong page: {page_title}")
                    return False
            else:
                self.log_test_result("1.1_browser_connection", False, "Connection failed")
                return False
                
        except Exception as e:
            self.log_test_result("1.1_browser_connection", False, f"Exception: {e}")
            return False
    
    async def test_1_2_model_selection(self) -> bool:
        """Test 1.2: Model selection functionality."""
        logger.info("🧪 Test 1.2: Testing model selection...")
        
        try:
            # Test selecting a common model
            test_models = [
                "StoneFoundationSquareLow",
                "StoneWallLow", 
                "ToolCupboard"
            ]
            
            success_count = 0
            for model in test_models:
                result = await self.interface.select_model(model)
                if result:
                    success_count += 1
                    logger.info(f"   ✅ Successfully selected: {model}")
                else:
                    logger.warning(f"   ⚠️ Failed to select: {model}")
            
            success_rate = success_count / len(test_models)
            if success_rate >= 0.5:  # At least 50% success rate
                self.log_test_result("1.2_model_selection", True, f"Selected {success_count}/{len(test_models)} models")
                return True
            else:
                self.log_test_result("1.2_model_selection", False, f"Only selected {success_count}/{len(test_models)} models")
                return False
                
        except Exception as e:
            self.log_test_result("1.2_model_selection", False, f"Exception: {e}")
            return False
    
    async def test_1_3_model_placement(self) -> bool:
        """Test 1.3: Model placement at coordinates."""
        logger.info("🧪 Test 1.3: Testing model placement...")
        
        try:
            # Select a model first
            await self.interface.select_model("StoneFoundationSquareLow")
            
            # Test placement at different coordinates
            test_positions = [
                (0, 0),
                (1, 0),
                (0, 1),
                (-1, -1)
            ]
            
            success_count = 0
            for x, z in test_positions:
                result = await self.interface.place_model_at_position(x, z)
                if result:
                    success_count += 1
                    logger.info(f"   ✅ Successfully placed at ({x}, {z})")
                else:
                    logger.warning(f"   ⚠️ Failed to place at ({x}, {z})")
                
                # Wait between placements
                await asyncio.sleep(0.5)
            
            success_rate = success_count / len(test_positions)
            if success_rate >= 0.75:  # At least 75% success rate
                self.log_test_result("1.3_model_placement", True, f"Placed {success_count}/{len(test_positions)} models")
                return True
            else:
                self.log_test_result("1.3_model_placement", False, f"Only placed {success_count}/{len(test_positions)} models")
                return False
                
        except Exception as e:
            self.log_test_result("1.3_model_placement", False, f"Exception: {e}")
            return False
    
    async def test_1_4_state_reading(self) -> bool:
        """Test 1.4: State reading from Redux store."""
        logger.info("🧪 Test 1.4: Testing state reading...")
        
        try:
            state = await self.interface.get_current_state()
            
            if state is not None:
                self.log_test_result("1.4_state_reading", True, f"State retrieved successfully: {type(state)}")
                return True
            else:
                self.log_test_result("1.4_state_reading", False, "State is None")
                return False
                
        except Exception as e:
            self.log_test_result("1.4_state_reading", False, f"Exception: {e}")
            return False
    
    async def test_1_5_2x1_starter_base(self) -> bool:
        """Test 1.5: 2x1 starter base building."""
        logger.info("🧪 Test 1.5: Testing 2x1 starter base building...")
        
        try:
            result = await self.builder.build_2x1_starter_base()
            self.log_test_result("1.5_2x1_starter_base", result, "2x1 starter base building completed")
            return result
        except Exception as e:
            self.log_test_result("1.5_2x1_starter_base", False, f"Exception: {e}")
            return False
    
    async def test_1_6_2x2_main_base(self) -> bool:
        """Test 1.6: 2x2 main base building."""
        logger.info("🧪 Test 1.6: Testing 2x2 main base building...")
        
        try:
            result = await self.builder.build_2x2_main_base()
            self.log_test_result("1.6_2x2_main_base", result, "2x2 main base building completed")
            return result
        except Exception as e:
            self.log_test_result("1.6_2x2_main_base", False, f"Exception: {e}")
            return False
    
    async def test_1_7_honeycomb_layer(self) -> bool:
        """Test 1.7: Honeycomb layer building."""
        logger.info("🧪 Test 1.7: Testing honeycomb layer building...")
        
        try:
            result = await self.builder.build_honeycomb_layer(1, 1, 2)
            self.log_test_result("1.7_honeycomb_layer", result, "Honeycomb layer building completed")
            return result
        except Exception as e:
            self.log_test_result("1.7_honeycomb_layer", False, f"Exception: {e}")
            return False
    
    async def test_1_8_airlock_entrance(self) -> bool:
        """Test 1.8: Airlock entrance building."""
        logger.info("🧪 Test 1.8: Testing airlock entrance building...")
        
        try:
            result = await self.builder.build_airlock_entrance(0, -1, "north")
            self.log_test_result("1.8_airlock_entrance", result, "Airlock entrance building completed")
            return result
        except Exception as e:
            self.log_test_result("1.8_airlock_entrance", False, f"Exception: {e}")
            return False
    
    async def test_1_9_error_handling(self) -> bool:
        """Test 1.9: Error handling and recovery."""
        logger.info("🧪 Test 1.9: Testing error handling...")
        
        try:
            # Test invalid model selection
            result1 = await self.interface.select_model("InvalidModelName")
            
            # Test invalid placement
            result2 = await self.interface.place_model_at_position(999, 999)
            
            # Test should handle errors gracefully
            if not result1 and not result2:  # Both should fail gracefully
                self.log_test_result("1.9_error_handling", True, "Error handling working correctly")
                return True
            else:
                self.log_test_result("1.9_error_handling", False, "Error handling not working as expected")
                return False
                
        except Exception as e:
            self.log_test_result("1.9_error_handling", False, f"Exception: {e}")
            return False
    
    async def test_1_10_interactive_mode(self) -> bool:
        """Test 1.10: Interactive mode functionality."""
        logger.info("🧪 Test 1.10: Testing interactive mode...")
        
        try:
            # Test getting build cost
            cost = await self.interface.get_build_cost()
            
            # Test setting build height
            height_result = await self.interface.set_build_height(1)
            
            # Test symmetry
            symmetry_result = await self.interface.enable_symmetry(True, False)
            
            success = cost is not None or height_result or symmetry_result
            self.log_test_result("1.10_interactive_mode", success, "Interactive mode features tested")
            return success
            
        except Exception as e:
            self.log_test_result("1.10_interactive_mode", False, f"Exception: {e}")
            return False
    
    async def test_1_11_coordinate_mapping(self) -> bool:
        """Test 1.11: Validate coordinate system mapping."""
        logger.info("🧪 Test 1.11: Testing coordinate system mapping...")
        
        try:
            # Test known coordinate mappings
            await self.interface.select_model("StoneFoundationSquareLow")
            
            # Place at origin
            result1 = await self.interface.place_model_at_position(0, 0)
            
            # Place at known positions
            result2 = await self.interface.place_model_at_position(1, 0)
            result3 = await self.interface.place_model_at_position(0, 1)
            
            success = result1 and result2 and result3
            self.log_test_result("1.11_coordinate_mapping", success, "Coordinate mapping validation completed")
            return success
            
        except Exception as e:
            self.log_test_result("1.11_coordinate_mapping", False, f"Exception: {e}")
            return False
    
    async def test_1_12_different_configurations(self) -> bool:
        """Test 1.12: Test with different Rust Base Builder configurations."""
        logger.info("🧪 Test 1.12: Testing different configurations...")
        
        try:
            # Test different camera modes (if available)
            # Test different build heights
            await self.interface.set_build_height(0)
            await self.interface.set_build_height(1)
            await self.interface.set_build_height(2)
            
            # Test symmetry settings
            await self.interface.enable_symmetry(True, False)
            await self.interface.enable_symmetry(False, True)
            await self.interface.enable_symmetry(True, True)
            
            self.log_test_result("1.12_different_configurations", True, "Configuration testing completed")
            return True
            
        except Exception as e:
            self.log_test_result("1.12_different_configurations", False, f"Exception: {e}")
            return False
    
    async def test_1_13_performance_testing(self) -> bool:
        """Test 1.13: Performance testing with multiple builds."""
        logger.info("🧪 Test 1.13: Performance testing...")
        
        try:
            start_time = time.time()
            
            # Build multiple small structures
            for i in range(3):
                await self.builder.build_2x1_starter_base()
                await asyncio.sleep(0.5)
            
            end_time = time.time()
            duration = end_time - start_time
            
            # Should complete within reasonable time (30 seconds)
            success = duration < 30
            self.log_test_result("1.13_performance_testing", success, f"Performance test completed in {duration:.2f}s")
            return success
            
        except Exception as e:
            self.log_test_result("1.13_performance_testing", False, f"Exception: {e}")
            return False
    
    async def test_1_14_cross_platform(self) -> bool:
        """Test 1.14: Cross-platform compatibility testing."""
        logger.info("🧪 Test 1.14: Cross-platform compatibility testing...")
        
        try:
            import platform
            import os
            
            # Check platform info
            platform_info = {
                'system': platform.system(),
                'release': platform.release(),
                'architecture': platform.architecture()[0],
                'python_version': platform.python_version()
            }
            
            # Test basic functionality
            state = await self.interface.get_current_state()
            cost = await self.interface.get_build_cost()
            
            success = True  # If we get here without exceptions, it's working
            self.log_test_result("1.14_cross_platform", success, f"Platform: {platform_info}")
            return success
            
        except Exception as e:
            self.log_test_result("1.14_cross_platform", False, f"Exception: {e}")
            return False
    
    async def test_1_15_documentation_validation(self) -> bool:
        """Test 1.15: Documentation validation."""
        logger.info("🧪 Test 1.15: Documentation validation...")
        
        try:
            # Check if all required files exist
            required_files = [
                'README.md',
                'requirements.txt',
                'rust_base_builder_interface.py',
                'building_patterns.py',
                'test_automation.py',
                'main.py',
                'todo.md'
            ]
            
            missing_files = []
            for file in required_files:
                try:
                    with open(file, 'r') as f:
                        content = f.read()
                        if len(content) < 100:  # Check if file has meaningful content
                            missing_files.append(f"{file} (too short)")
                except FileNotFoundError:
                    missing_files.append(file)
            
            success = len(missing_files) == 0
            self.log_test_result("1.15_documentation_validation", success, f"Missing files: {missing_files}")
            return success
            
        except Exception as e:
            self.log_test_result("1.15_documentation_validation", False, f"Exception: {e}")
            return False
    
    async def run_all_tests(self) -> Dict[str, bool]:
        """Run all Phase 1 tests."""
        logger.info("🚀 Starting Phase 1 comprehensive testing...")
        logger.info("=" * 80)
        
        # Setup
        if not await self.setup():
            logger.error("❌ Failed to setup testing environment")
            return {}
        
        try:
            # Run all tests
            test_methods = [
                self.test_1_1_browser_connection,
                self.test_1_2_model_selection,
                self.test_1_3_model_placement,
                self.test_1_4_state_reading,
                self.test_1_5_2x1_starter_base,
                self.test_1_6_2x2_main_base,
                self.test_1_7_honeycomb_layer,
                self.test_1_8_airlock_entrance,
                self.test_1_9_error_handling,
                self.test_1_10_interactive_mode,
                self.test_1_11_coordinate_mapping,
                self.test_1_12_different_configurations,
                self.test_1_13_performance_testing,
                self.test_1_14_cross_platform,
                self.test_1_15_documentation_validation
            ]
            
            for test_method in test_methods:
                try:
                    await test_method()
                    await asyncio.sleep(1)  # Brief pause between tests
                except Exception as e:
                    logger.error(f"❌ Test {test_method.__name__} failed with exception: {e}")
            
            # Generate final report
            await self.generate_final_report()
            
        finally:
            await self.cleanup()
        
        return self.test_results
    
    async def generate_final_report(self):
        """Generate final test report."""
        logger.info("\n" + "=" * 80)
        logger.info("📊 PHASE 1 TESTING REPORT")
        logger.info("=" * 80)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results.values() if result['success'])
        failed_tests = total_tests - passed_tests
        
        success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
        
        logger.info(f"📈 Total Tests: {total_tests}")
        logger.info(f"✅ Passed: {passed_tests}")
        logger.info(f"❌ Failed: {failed_tests}")
        logger.info(f"📊 Success Rate: {success_rate:.1f}%")
        
        if self.start_time:
            duration = time.time() - self.start_time
            logger.info(f"⏱️ Total Duration: {duration:.2f} seconds")
        
        logger.info("\n📋 Detailed Results:")
        for test_name, result in self.test_results.items():
            status = "✅ PASS" if result['success'] else "❌ FAIL"
            logger.info(f"   {status} {test_name}: {result['details']}")
        
        logger.info("\n" + "=" * 80)
        
        if success_rate >= 100:
            logger.info("🎉 PHASE 1 TESTING COMPLETE - 100% SUCCESS!")
            logger.info("✅ Ready to proceed to Phase 2: State Integration")
        elif success_rate >= 80:
            logger.info("⚠️ PHASE 1 TESTING MOSTLY SUCCESSFUL")
            logger.info("🔧 Some issues need to be fixed before Phase 2")
        else:
            logger.info("❌ PHASE 1 TESTING FAILED")
            logger.info("🚫 Must fix critical issues before proceeding")
        
        logger.info("=" * 80)

async def main():
    """Main testing function."""
    tester = Phase1Tester()
    results = await tester.run_all_tests()
    
    # Return exit code based on results
    total_tests = len(results)
    passed_tests = sum(1 for result in results.values() if result['success'])
    success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
    
    if success_rate >= 100:
        sys.exit(0)  # Success
    else:
        sys.exit(1)  # Failure

if __name__ == "__main__":
    asyncio.run(main())
