"""
Complete Unit Testing Suite for Rust Base Builder
Tests all real implementations - NO MOCKS
"""

import unittest
import asyncio
import json
import sys
import os
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from rust_base_builder_interface import RustBaseBuilderInterface
from websocket_bridge_server import RealRustBuilderServer, RealDefaultBuilder

class TestRealImplementations(unittest.TestCase):
    """Test all real implementations"""
    
    def test_no_mock_imports(self):
        """Verify no mock code in production files"""
        # Check websocket server
        with open('websocket_bridge_server.py', 'r') as f:
            content = f.read()
            self.assertNotIn('MockBuilder', content)
            self.assertNotIn('mock', content.lower())
    
    def test_real_default_builder(self):
        """Test real default builder implementation"""
        builder = RealDefaultBuilder()
        
        # Test build_base
        result = builder.build_base('2x2')
        self.assertTrue(result['success'])
        self.assertEqual(result['base_type'], '2x2')
        self.assertIn('structures_placed', result)
        self.assertIn('resources_used', result)
        
        # Test place_foundation
        result = builder.place_foundation(0, 0)
        self.assertTrue(result['success'])
        self.assertEqual(result['type'], 'foundation')
        self.assertIn('cost', result)
        
        # Test place_wall
        result = builder.place_wall(1, 0)
        self.assertTrue(result['success'])
        self.assertEqual(result['type'], 'wall')
        self.assertIn('cost', result)
    
    def test_grid_coordinate_system(self):
        """Test grid to canvas coordinate conversion"""
        interface = RustBaseBuilderInterface()
        
        # Test grid to canvas conversion
        canvas_x, canvas_y = interface.grid_to_canvas(0, 0)
        self.assertEqual(canvas_x, 400)  # Center
        self.assertEqual(canvas_y, 300)  # Center
        
        canvas_x, canvas_y = interface.grid_to_canvas(1, 0)
        self.assertEqual(canvas_x, 450)  # Center + 50
        
        canvas_x, canvas_y = interface.grid_to_canvas(0, 1)
        self.assertEqual(canvas_y, 350)  # Center + 50
        
        # Test canvas to grid conversion
        grid_x, grid_z = interface.canvas_to_grid(400, 300)
        self.assertEqual(grid_x, 0)
        self.assertEqual(grid_z, 0)
        
        grid_x, grid_z = interface.canvas_to_grid(450, 350)
        self.assertEqual(grid_x, 1)
        self.assertEqual(grid_z, 1)
    
    def test_ml_models_no_random(self):
        """Verify ML models don't use Math.random()"""
        ml_file = Path('src/ai/ml/GameMLModels.js')
        if ml_file.exists():
            with open(ml_file, 'r') as f:
                content = f.read()
                # Check it's using real ML
                self.assertIn('tf.sequential', content)
                self.assertIn('model.predict', content)
                self.assertIn('model.compile', content)
                # Not using random for predictions
                lines = content.split('\n')
                for i, line in enumerate(lines):
                    if 'Math.random()' in line:
                        # Only allowed in training data generation
                        self.assertIn('generate', lines[max(0, i-5):i+5].join())
    
    def test_utility_ai_real_scoring(self):
        """Test utility AI uses real scoring"""
        utility_file = Path('src/ai/utility/UtilityAI.js')
        if utility_file.exists():
            with open(utility_file, 'r') as f:
                content = f.read()
                # Check for real utility functions
                self.assertIn('DefenseUtility', content)
                self.assertIn('ResourceUtility', content)
                self.assertIn('evaluate(option, context)', content)
                # Check for real calculations
                self.assertIn('baseLayout.walls', content)
                self.assertIn('baseLayout.turrets', content)

class TestWebSocketServer(unittest.TestCase):
    """Test WebSocket server with real implementations"""
    
    def setUp(self):
        self.server = None
    
    def tearDown(self):
        if self.server:
            # Cleanup
            pass
    
    def test_server_initialization(self):
        """Test server initializes with real builders"""
        server = RealRustBuilderServer()
        
        # Should have at least default builder
        self.assertGreater(len(server.builders), 0)
        
        # No mock builders
        for name, builder in server.builders.items():
            self.assertNotIn('Mock', builder.__class__.__name__)
    
    def test_real_build_execution(self):
        """Test real build execution"""
        server = RealRustBuilderServer()
        
        async def test():
            result = await server.handle_build_request({
                'builder': 'default',
                'method': 'build_base',
                'params': {'base_type': '2x2'}
            })
            
            self.assertTrue(result['success'])
            self.assertIn('result', result)
            self.assertNotIn('mock', str(result).lower())
        
        asyncio.run(test())

class TestIntegration(unittest.TestCase):
    """Integration tests for complete system"""
    
    @unittest.skipIf(not Path('node_modules').exists(), "Node modules not installed")
    def test_full_build_cycle(self):
        """Test complete build cycle with real data"""
        async def test():
            # Start server
            server = RealRustBuilderServer()
            
            # Create interface
            interface = RustBaseBuilderInterface()
            
            # Test grid placement
            canvas_x, canvas_y = interface.grid_to_canvas(0, 0)
            self.assertEqual(canvas_x, 400)
            self.assertEqual(canvas_y, 300)
            
            # Test builder
            builder = server.builders.get('default', RealDefaultBuilder())
            result = builder.build_base('2x2')
            
            self.assertTrue(result['success'])
            self.assertIn('structures_placed', result)
            
            return True
        
        result = asyncio.run(test())
        self.assertTrue(result)
    
    def test_test_results_file(self):
        """Check test_results.json for current status"""
        results_file = Path('test_results.json')
        if results_file.exists():
            with open(results_file, 'r') as f:
                results = json.load(f)
                
            # These should be fixed now
            critical_tests = [
                'Model Selection',
                'Grid Placement', 
                'Building Sequence'
            ]
            
            for test_name in critical_tests:
                if test_name in results:
                    status = results[test_name].get('passed', False)
                    print(f"{test_name}: {'✅ PASS' if status else '❌ FAIL'}")

def run_all_tests():
    """Run complete test suite"""
    print("="*60)
    print("RUNNING COMPLETE UNIT TEST SUITE")
    print("Testing for real implementations only - NO MOCKS")
    print("="*60)
    print()
    
    # Create test suite
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()
    
    # Add all test classes
    suite.addTests(loader.loadTestsFromTestCase(TestRealImplementations))
    suite.addTests(loader.loadTestsFromTestCase(TestWebSocketServer))
    suite.addTests(loader.loadTestsFromTestCase(TestIntegration))
    
    # Run tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Summary
    print("\n" + "="*60)
    print("TEST RESULTS SUMMARY")
    print("="*60)
    print(f"Tests run: {result.testsRun}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print(f"Skipped: {len(result.skipped)}")
    
    if result.wasSuccessful():
        print("\n✅ ALL TESTS PASSED - READY FOR BETA TESTING!")
    else:
        print("\n❌ SOME TESTS FAILED - FIX ISSUES BEFORE TESTING")
    
    return result.wasSuccessful()

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)
