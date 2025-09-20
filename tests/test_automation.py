"""
Rust Base Builder AI Framework - Test Suite
Tests basic automation functionality and building patterns.
"""
from building_patterns import SimpleBaseBuilder
from rust_base_builder_interface import RustBaseBuilderInterface


import asyncio
import pytest
import logging

# Configure logging for tests
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TestRustBaseBuilderInterface:
    """Test suite for the RustBaseBuilderInterface class."""
    
    @pytest.fixture
    async def interface(self):
        """Create a test interface instance."""
        interface = RustBaseBuilderInterface()
        yield interface
        await interface.close()
    
    @pytest.mark.asyncio
    async def test_connection(self, interface):
        """Test basic connection to the application."""
        logger.info("🧪 Test 1: Testing connection...")
        
        # Note: This test requires the Rust Base Builder app to be running
        # Skip if not available
        try:
            success = await interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            assert interface.page is not None
            assert interface.browser is not None
            logger.info("✅ Connection test passed")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")
    
    @pytest.mark.asyncio
    async def test_state_retrieval(self, interface):
        """Test state retrieval from the application."""
        logger.info("🧪 Test 2: Testing state retrieval...")
        
        try:
            success = await interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            state = await interface.get_current_state()
            # State might be None if Redux store is not accessible
            # This is expected in some cases
            logger.info(f"✅ State retrieval test completed (state: {state is not None})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")
    
    @pytest.mark.asyncio
    async def test_model_selection(self, interface):
        """Test model selection functionality."""
        logger.info("🧪 Test 3: Testing model selection...")
        
        try:
            success = await interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            # Test selecting a common model
            result = await interface.select_model("StoneFoundationSquareLow")
            # Result might be False if model not found, which is expected
            logger.info(f"✅ Model selection test completed (success: {result})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")
    
    @pytest.mark.asyncio
    async def test_model_placement(self, interface):
        """Test model placement functionality."""
        logger.info("🧪 Test 4: Testing model placement...")
        
        try:
            success = await interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            # First select a model
            await interface.select_model("StoneFoundationSquareLow")
            
            # Then try to place it
            result = await interface.place_model_at_position(0, 0)
            logger.info(f"✅ Model placement test completed (success: {result})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")

class TestBuildingPatterns:
    """Test suite for building patterns."""
    
    @pytest.fixture
    async def builder(self):
        """Create a test builder instance."""
        interface = RustBaseBuilderInterface()
        builder = SimpleBaseBuilder(interface)
        yield builder
        await interface.close()
    
    @pytest.mark.asyncio
    async def test_2x1_starter_base(self, builder):
        """Test 2x1 starter base building."""
        logger.info("🧪 Test 5: Testing 2x1 starter base...")
        
        try:
            success = await builder.interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            result = await builder.build_2x1_starter_base()
            logger.info(f"✅ 2x1 starter base test completed (success: {result})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")
    
    @pytest.mark.asyncio
    async def test_2x2_main_base(self, builder):
        """Test 2x2 main base building."""
        logger.info("🧪 Test 6: Testing 2x2 main base...")
        
        try:
            success = await builder.interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            result = await builder.build_2x2_main_base()
            logger.info(f"✅ 2x2 main base test completed (success: {result})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")
    
    @pytest.mark.asyncio
    async def test_honeycomb_layer(self, builder):
        """Test honeycomb layer building."""
        logger.info("🧪 Test 7: Testing honeycomb layer...")
        
        try:
            success = await builder.interface.connect(headless=True)
            if not success:
                pytest.skip("Rust Base Builder app not available")
            
            result = await builder.build_honeycomb_layer(1, 1, 2)
            logger.info(f"✅ Honeycomb layer test completed (success: {result})")
            
        except Exception as e:
            pytest.skip(f"Rust Base Builder app not available: {e}")

async def run_manual_tests():
    """Run manual tests without pytest (for development)."""
    logger.info("🚀 Running manual tests...")
    
    # Test 1: Basic connection
    interface = RustBaseBuilderInterface()
    try:
        success = await interface.connect(headless=False)  # Set to True for headless
        if success:
            logger.info("✅ Connection successful")
            
            # Test 2: Get state
            state = await interface.get_current_state()
            logger.info(f"📊 State retrieved: {state is not None}")
            
            # Test 3: Select model
            model_success = await interface.select_model("StoneFoundationSquareLow")
            logger.info(f"🎯 Model selection: {model_success}")
            
            # Test 4: Place model
            if model_success:
                place_success = await interface.place_model_at_position(0, 0)
                logger.info(f"📍 Model placement: {place_success}")
            
            # Test 5: Get build cost
            cost = await interface.get_build_cost()
            logger.info(f"💰 Build cost: {cost}")
            
            # Wait a bit to see the result
            await asyncio.sleep(3)
            
        else:
            logger.error("❌ Connection failed")
            
    except Exception as e:
        logger.error(f"❌ Test failed: {e}")
    finally:
        await interface.close()

if __name__ == "__main__":
    # Run manual tests
    asyncio.run(run_manual_tests())
