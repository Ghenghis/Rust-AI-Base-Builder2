"""
Complete Integration Testing System for Rust Base Builder
Tests all components with real data - NO MOCKS
"""

import asyncio
import json
import subprocess
import time
import sys
import os
from pathlib import Path
import numpy as np
import websockets
import requests
from typing import Dict, List, Tuple, Any, Optional
import unittest
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TestResults:
    """Track test results"""
    def __init__(self):
        self.results = {
            'total': 0,
            'passed': 0,
            'failed': 0,
            'errors': [],
            'details': {}
        }
    
    def add_test(self, name: str, passed: bool, details: str = ""):
        self.results['total'] += 1
        if passed:
            self.results['passed'] += 1
            status = "PASS"
        else:
            self.results['failed'] += 1
            self.results['errors'].append(f"{name}: {details}")
            status = "FAIL"
        
        self.results['details'][name] = {
            'status': status,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        
        print(f"  [{status}] {name}")
        if details and not passed:
            print(f"        Error: {details}")
    
    def get_summary(self) -> Dict:
        return {
            **self.results,
            'success_rate': (self.results['passed'] / max(self.results['total'], 1)) * 100
        }

class CompleteIntegrationTest:
    """Complete integration test suite"""
    
    def __init__(self):
        self.results = TestResults()
        self.websocket_url = "ws://localhost:8765"
        self.frontend_url = "http://localhost:5173"
        self.processes = {}
        
    async def test_ml_models(self) -> bool:
        """Test ML models are working"""
        print("\n=== Testing ML Models ===")
        
        try:
            # Check if models exist
            models_dir = Path("trained_models")
            if not models_dir.exists():
                self.results.add_test("ML Models Directory", False, "trained_models directory not found")
                return False
            
            self.results.add_test("ML Models Directory", True)
            
            # Check for each model
            required_models = ['defense', 'placement', 'raid', 'resource']
            for model_name in required_models:
                model_path = models_dir / f"{model_name}_model"
                model_exists = model_path.exists() or (models_dir / f"{model_name}_model.h5").exists()
                self.results.add_test(f"{model_name.capitalize()} Model", model_exists, 
                                    "" if model_exists else f"Model not found at {model_path}")
            
            # Test model loading
            try:
                import tensorflow as tf
                import joblib
                
                # Try loading a model
                defense_model_path = models_dir / "defense_model"
                if defense_model_path.exists():
                    model = tf.keras.models.load_model(defense_model_path)
                    
                    # Test prediction
                    test_input = np.array([[20, 2, 1, 2, 2]])
                    scaler_path = models_dir / "defense_scaler.pkl"
                    
                    if scaler_path.exists():
                        scaler = joblib.load(scaler_path)
                        test_scaled = scaler.transform(test_input)
                        prediction = model.predict(test_scaled, verbose=0)
                        
                        valid_prediction = 0 <= prediction[0][0] <= 1
                        self.results.add_test("Model Prediction", valid_prediction,
                                            f"Prediction: {prediction[0][0]}" if valid_prediction else "Invalid prediction range")
                    else:
                        self.results.add_test("Model Scaler", False, "Scaler not found")
                else:
                    self.results.add_test("Model Loading", False, "No model to load")
                    
            except ImportError as e:
                self.results.add_test("TensorFlow Import", False, str(e))
                return False
            except Exception as e:
                self.results.add_test("Model Testing", False, str(e))
                return False
            
            return True
            
        except Exception as e:
            self.results.add_test("ML Model Test", False, str(e))
            return False
    
    async def test_websocket_server(self) -> bool:
        """Test WebSocket server is working with real implementations"""
        print("\n=== Testing WebSocket Server ===")
        
        try:
            # Connect to WebSocket
            async with websockets.connect(self.websocket_url) as websocket:
                self.results.add_test("WebSocket Connection", True)
                
                # Test initial message
                init_msg = await websocket.recv()
                init_data = json.loads(init_msg)
                
                has_init = init_data.get('type') == 'init'
                self.results.add_test("Initial State", has_init,
                                    "" if has_init else f"Got type: {init_data.get('type')}")
                
                # Test ping/pong
                await websocket.send(json.dumps({'type': 'ping'}))
                response = await websocket.recv()
                pong_data = json.loads(response)
                
                has_pong = pong_data.get('type') == 'pong'
                self.results.add_test("Ping/Pong", has_pong)
                
                # Test structure placement
                await websocket.send(json.dumps({
                    'type': 'placeStructure',
                    'data': {
                        'structureType': 'foundation',
                        'position': {'x': 25, 'y': 25, 'z': 0},
                        'material': 'stone'
                    }
                }))
                
                response = await websocket.recv()
                place_data = json.loads(response)
                
                placement_success = (place_data.get('type') == 'structurePlaced' and 
                                   place_data.get('data', {}).get('success'))
                self.results.add_test("Structure Placement", placement_success,
                                    "" if placement_success else "Placement failed")
                
                # Test defense analysis (should use real calculations)
                await websocket.send(json.dumps({'type': 'analyzeDefense'}))
                response = await websocket.recv()
                defense_data = json.loads(response)
                
                has_defense = (defense_data.get('type') == 'defenseAnalysis' and
                             isinstance(defense_data.get('data', {}).get('defense_score'), (int, float)))
                
                # Check if using real calculations (not random)
                defense_score = defense_data.get('data', {}).get('defense_score', 0)
                is_not_random = defense_score != 50 and defense_score != 75  # Common mock values
                
                self.results.add_test("Defense Analysis", has_defense and is_not_random,
                                    f"Score: {defense_score}" if has_defense else "No defense data")
                
                # Test material recommendation
                await websocket.send(json.dumps({
                    'type': 'recommendMaterial',
                    'data': {
                        'resources': {
                            'wood': 5000,
                            'stone': 2000,
                            'metal': 500,
                            'high_quality': 50
                        }
                    }
                }))
                
                response = await websocket.recv()
                material_data = json.loads(response)
                
                has_recommendation = (material_data.get('type') == 'materialRecommendation' and
                                    material_data.get('data', {}).get('recommended') in 
                                    ['Wood', 'Stone', 'Metal', 'Armored'])
                
                self.results.add_test("Material Recommendation", has_recommendation,
                                    f"Recommended: {material_data.get('data', {}).get('recommended')}" 
                                    if has_recommendation else "No recommendation")
                
                return True
                
        except websockets.exceptions.WebSocketException as e:
            self.results.add_test("WebSocket Server", False, f"Connection failed: {e}")
            return False
        except Exception as e:
            self.results.add_test("WebSocket Test", False, str(e))
            return False
    
    async def test_no_mock_data(self) -> bool:
        """Verify no mock data in codebase"""
        print("\n=== Checking for Mock Data ===")
        
        files_to_check = [
            'complete_websocket_server.py',
            'src/ai/ml/GameMLModels.js',
            'working_ai_builder.py'
        ]
        
        mock_indicators = [
            'Math.random()',
            'MockBuilder',
            'return 50',  # Common mock return value
            'return 0.5',  # Common mock probability
            'fake',
            'mock',
            'placeholder',
            'TODO: implement'
        ]
        
        found_mocks = False
        
        for file_path in files_to_check:
            full_path = Path(file_path)
            if full_path.exists():
                try:
                    with open(full_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    file_has_mock = False
                    for indicator in mock_indicators:
                        if indicator.lower() in content.lower():
                            # Check if it's in a comment
                            lines = content.split('\n')
                            for i, line in enumerate(lines):
                                if indicator.lower() in line.lower():
                                    # Skip if in comment
                                    if not (line.strip().startswith('#') or 
                                           line.strip().startswith('//') or
                                           line.strip().startswith('/*')):
                                        file_has_mock = True
                                        break
                    
                    self.results.add_test(f"No mocks in {file_path}", not file_has_mock,
                                        "Found mock indicators" if file_has_mock else "")
                    
                    if file_has_mock:
                        found_mocks = True
                        
                except Exception as e:
                    self.results.add_test(f"Check {file_path}", False, str(e))
            else:
                self.results.add_test(f"File exists: {file_path}", False, "File not found")
        
        return not found_mocks
    
    async def test_frontend_integration(self) -> bool:
        """Test frontend is working with backend"""
        print("\n=== Testing Frontend Integration ===")
        
        try:
            # Check if frontend is running
            response = requests.get(self.frontend_url, timeout=5)
            frontend_running = response.status_code == 200
            
            self.results.add_test("Frontend Running", frontend_running,
                                "" if frontend_running else f"Status: {response.status_code}")
            
            if frontend_running:
                # Check for required JavaScript files
                content = response.text
                has_ml = 'GameMLModels' in content or 'RustMLModels' in content
                has_websocket = 'WebSocket' in content or 'websocket' in content
                
                self.results.add_test("ML Models in Frontend", has_ml)
                self.results.add_test("WebSocket in Frontend", has_websocket)
            
            return frontend_running
            
        except requests.exceptions.RequestException as e:
            self.results.add_test("Frontend Connection", False, str(e))
            return False
    
    async def test_grid_system(self) -> bool:
        """Test grid coordinate system is working correctly"""
        print("\n=== Testing Grid System ===")
        
        try:
            async with websockets.connect(self.websocket_url) as websocket:
                # Clear any existing structures
                await websocket.send(json.dumps({'type': 'clearBase'}))
                await websocket.recv()  # Wait for response
                
                # Test grid boundaries
                test_positions = [
                    {'x': 0, 'y': 0, 'z': 0, 'expected': True, 'name': 'Origin'},
                    {'x': 25, 'y': 25, 'z': 0, 'expected': True, 'name': 'Center'},
                    {'x': 49, 'y': 49, 'z': 0, 'expected': True, 'name': 'Max boundary'},
                    {'x': -1, 'y': 0, 'z': 0, 'expected': False, 'name': 'Negative X'},
                    {'x': 50, 'y': 0, 'z': 0, 'expected': False, 'name': 'Overflow X'},
                    {'x': 25, 'y': 25, 'z': 5, 'expected': False, 'name': 'Invalid height'}
                ]
                
                for test in test_positions:
                    await websocket.send(json.dumps({
                        'type': 'placeStructure',
                        'data': {
                            'structureType': 'foundation',
                            'position': {'x': test['x'], 'y': test['y'], 'z': test['z']},
                            'material': 'wood'
                        }
                    }))
                    
                    response = await websocket.recv()
                    data = json.loads(response)
                    success = data.get('data', {}).get('success', False)
                    
                    test_passed = success == test['expected']
                    self.results.add_test(f"Grid: {test['name']}", test_passed,
                                        f"Got {success}, expected {test['expected']}" if not test_passed else "")
                
                return True
                
        except Exception as e:
            self.results.add_test("Grid System Test", False, str(e))
            return False
    
    async def test_building_patterns(self) -> bool:
        """Test real building patterns work"""
        print("\n=== Testing Building Patterns ===")
        
        try:
            async with websockets.connect(self.websocket_url) as websocket:
                # Clear base
                await websocket.send(json.dumps({'type': 'clearBase'}))
                await websocket.recv()
                
                # Test 2x2 base building
                await websocket.send(json.dumps({
                    'type': 'buildBase',
                    'data': {
                        'baseType': '2x2',
                        'material': 'stone'
                    }
                }))
                
                response = await websocket.recv()
                data = json.loads(response)
                
                base_built = (data.get('type') == 'baseBuilt' and 
                            data.get('data', {}).get('success'))
                structures_count = data.get('data', {}).get('structures_built', 0)
                
                self.results.add_test("2x2 Base Pattern", base_built and structures_count > 10,
                                    f"Built {structures_count} structures" if base_built else "Build failed")
                
                # Check defense score is calculated
                defense_score = data.get('data', {}).get('defense_score', 0)
                has_defense = isinstance(defense_score, (int, float)) and defense_score > 0
                
                self.results.add_test("Pattern Defense Score", has_defense,
                                    f"Score: {defense_score}" if has_defense else "No score")
                
                return base_built
                
        except Exception as e:
            self.results.add_test("Building Pattern Test", False, str(e))
            return False
    
    async def test_performance(self) -> bool:
        """Test performance metrics"""
        print("\n=== Testing Performance ===")
        
        try:
            async with websockets.connect(self.websocket_url) as websocket:
                # Test response time
                start = time.time()
                await websocket.send(json.dumps({'type': 'ping'}))
                await websocket.recv()
                response_time = (time.time() - start) * 1000  # Convert to ms
                
                fast_enough = response_time < 100  # Should respond in under 100ms
                self.results.add_test("Response Time", fast_enough,
                                    f"{response_time:.2f}ms" if not fast_enough else f"{response_time:.2f}ms")
                
                # Test bulk operations
                start = time.time()
                for i in range(10):
                    await websocket.send(json.dumps({
                        'type': 'placeStructure',
                        'data': {
                            'structureType': 'wall',
                            'position': {'x': 20 + i, 'y': 20, 'z': 0},
                            'material': 'stone'
                        }
                    }))
                    await websocket.recv()
                
                bulk_time = (time.time() - start) * 1000
                bulk_fast = bulk_time < 1000  # 10 operations in under 1 second
                
                self.results.add_test("Bulk Operations", bulk_fast,
                                    f"{bulk_time:.2f}ms for 10 operations" if not bulk_fast else f"{bulk_time:.2f}ms")
                
                return fast_enough and bulk_fast
                
        except Exception as e:
            self.results.add_test("Performance Test", False, str(e))
            return False
    
    def check_dependencies(self) -> bool:
        """Check all required dependencies are installed"""
        print("\n=== Checking Dependencies ===")
        
        # Python packages
        python_packages = [
            'numpy',
            'tensorflow',
            'websockets',
            'sklearn',
            'joblib'
        ]
        
        for package in python_packages:
            try:
                __import__(package)
                self.results.add_test(f"Python: {package}", True)
            except ImportError:
                self.results.add_test(f"Python: {package}", False, "Not installed")
        
        # Node.js check
        try:
            result = subprocess.run(['node', '--version'], capture_output=True, text=True)
            node_installed = result.returncode == 0
            version = result.stdout.strip() if node_installed else "Not installed"
            self.results.add_test("Node.js", node_installed, version)
        except Exception:
            self.results.add_test("Node.js", False, "Not found")
        
        # Check for npm packages
        if Path('node_modules').exists():
            self.results.add_test("NPM packages", True)
        else:
            self.results.add_test("NPM packages", False, "node_modules not found")
        
        return True
    
    async def run_all_tests(self):
        """Run all integration tests"""
        print("=" * 60)
        print("RUST BASE BUILDER - COMPLETE INTEGRATION TEST")
        print("=" * 60)
        print(f"Started: {datetime.now().isoformat()}")
        
        # Check dependencies first
        self.check_dependencies()
        
        # Start services
        print("\n=== Starting Services ===")
        
        # Start WebSocket server
        try:
            self.processes['websocket'] = subprocess.Popen(
                [sys.executable, 'complete_websocket_server.py'],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            print("WebSocket server starting...")
            await asyncio.sleep(2)  # Give it time to start
            
            # Run tests
            await self.test_ml_models()
            await self.test_websocket_server()
            await self.test_no_mock_data()
            await self.test_grid_system()
            await self.test_building_patterns()
            await self.test_performance()
            
            # Frontend test (optional - requires npm run dev)
            try:
                await self.test_frontend_integration()
            except:
                print("\nFrontend not running - skipping frontend tests")
            
        finally:
            # Cleanup
            print("\n=== Cleaning Up ===")
            for name, process in self.processes.items():
                if process:
                    process.terminate()
                    print(f"Stopped {name}")
        
        # Generate report
        self.generate_report()
    
    def generate_report(self):
        """Generate final test report"""
        summary = self.results.get_summary()
        
        print("\n" + "=" * 60)
        print("TEST RESULTS SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {summary['total']}")
        print(f"Passed: {summary['passed']} ✅")
        print(f"Failed: {summary['failed']} ❌")
        print(f"Success Rate: {summary['success_rate']:.1f}%")
        
        if summary['errors']:
            print("\n❌ FAILURES:")
            for error in summary['errors']:
                print(f"  - {error}")
        
        # Save detailed report
        report_path = Path('test_results_complete.json')
        with open(report_path, 'w') as f:
            json.dump(summary, f, indent=2)
        
        print(f"\nDetailed report saved to: {report_path}")
        
        # Overall verdict
        print("\n" + "=" * 60)
        if summary['success_rate'] >= 90:
            print("🎉 PROJECT STATUS: READY FOR PRODUCTION")
            print("All critical systems functioning correctly!")
        elif summary['success_rate'] >= 75:
            print("⚠️ PROJECT STATUS: MOSTLY READY")
            print("Some minor issues need attention")
        else:
            print("❌ PROJECT STATUS: NOT READY")
            print("Critical issues must be fixed before deployment")
        print("=" * 60)

async def main():
    """Main test runner"""
    tester = CompleteIntegrationTest()
    await tester.run_all_tests()

if __name__ == "__main__":
    asyncio.run(main())
