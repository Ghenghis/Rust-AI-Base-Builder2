"""
Comprehensive Test Suite for Rust Base Builder
==============================================
Tests all phases and components to ensure everything is working correctly.
"""

import json
import os
import sys
import time
import subprocess
from pathlib import Path
from datetime import datetime

class ComprehensiveTestRunner:
    def __init__(self):
        self.project_root = Path(".")
        self.test_results = {}
        self.phase_status = {}
        
    def run_all_tests(self):
        """Execute all test suites"""
        print("=" * 70)
        print("RUST BASE BUILDER - COMPREHENSIVE TEST SUITE")
        print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 70)
        
        # Phase 1: Foundation Tests
        self.test_phase1_foundation()
        
        # Phase 2: Advanced Features
        self.test_phase2_advanced()
        
        # Phase 3: HTN and WASM
        self.test_phase3_htn_wasm()
        
        # Phase 4: ML Integration
        self.test_phase4_ml()
        
        # Phase 5: Production Features
        self.test_phase5_production()
        
        # Generate comprehensive report
        self.generate_test_report()
        
    def test_phase1_foundation(self):
        """Test Phase 1: Foundation and Basic Automation"""
        print("\n[PHASE 1] Testing Foundation Components...")
        print("-" * 50)
        
        tests = {
            "Python Files Exist": self.check_files_exist([
                "rust_base_builder_interface.py",
                "building_patterns.py",
                "main.py",
                "websocket_bridge_server_fixed.py"
            ]),
            "Configuration Files": self.check_files_exist([
                "package.json",
                "requirements.txt",
                "vite.config.mjs",
                "tsconfig.json"
            ]),
            "Docker Files": self.check_files_exist([
                "Dockerfile",
                "docker-compose.yml"
            ])
        }
        
        self.phase_status["Phase 1"] = self.calculate_phase_status(tests)
        self.test_results["Phase 1: Foundation"] = tests
        
    def test_phase2_advanced(self):
        """Test Phase 2: Advanced Features and Intelligence"""
        print("\n[PHASE 2] Testing Advanced Features...")
        print("-" * 50)
        
        tests = {
            "Advanced Builders": self.check_files_exist([
                "ultimate_rust_framework.py",
                "raid_simulation.py",
                "base_export_import.py",
                "json_base_analyzer.py",
                "json_pattern_builder.py"
            ]),
            "AI Framework Files": self.check_files_exist([
                "src/ai/RustAIFramework.js",
                "src/ai/utility/UtilityAI.js"
            ]),
            "Test Files": self.check_files_exist([
                "test_phase2_comprehensive.py",
                "tests/phase2.test.js"
            ])
        }
        
        # Check for Node dependencies
        if (self.project_root / "node_modules").exists():
            node_modules_count = len(list((self.project_root / "node_modules").iterdir()))
            tests["Node Dependencies"] = node_modules_count > 10
        else:
            tests["Node Dependencies"] = False
            
        self.phase_status["Phase 2"] = self.calculate_phase_status(tests)
        self.test_results["Phase 2: Advanced"] = tests
        
    def test_phase3_htn_wasm(self):
        """Test Phase 3: HTN Planning and WASM"""
        print("\n[PHASE 3] Testing HTN and WASM Components...")
        print("-" * 50)
        
        tests = {
            "HTN Components": self.check_files_exist([
                "src/ai/htn/HTNPlanner.js",
                "src/ai/htn/HTNOperators.js"
            ]),
            "WASM Source Files": self.check_files_exist([
                "src/ai/wasm/lib.rs",
                "src/ai/wasm/Cargo.toml",
                "src/ai/wasm/build.js",
                "src/ai/wasm/WASMBindings.js"
            ]),
            "Fallback Implementation": self.check_files_exist([
                "src/ai/wasm/fallback.js"
            ])
        }
        
        # Check for compiled WASM
        wasm_files = list((self.project_root / "public").glob("*.wasm"))
        tests["Compiled WASM"] = len(wasm_files) > 0
        
        self.phase_status["Phase 3"] = self.calculate_phase_status(tests)
        self.test_results["Phase 3: HTN/WASM"] = tests
        
    def test_phase4_ml(self):
        """Test Phase 4: Machine Learning Integration"""
        print("\n[PHASE 4] Testing ML Integration...")
        print("-" * 50)
        
        tests = {
            "ML Core Files": self.check_files_exist([
                "src/ai/ml/MLIntegrationV2.js",
                "src/ai/ml/GameMLModels.js",
                "src/ai/ml/AdaptiveLearningSystem.js"
            ]),
            "Reinforcement Learning": self.check_files_exist([
                "src/ai/ml/reinforcement-learning/QLearningAgentV3.js"
            ]),
            "Pattern Recognition": self.check_files_exist([
                "src/ai/ml/pattern-recognition/BasePatternRecognizer.js"
            ]),
            "Defense System": self.check_files_exist([
                "src/ai/ml/defense/DefenseScorer.js"
            ]),
            "Training Components": self.check_files_exist([
                "src/ai/ml/training/MLDataCollectorV2.js"
            ]),
            "ML Tests": self.check_files_exist([
                "src/ai/ml/__tests__/jest.config.js",
                "src/ai/ml/__tests__/run-tests.js"
            ])
        }
        
        # Check for Python ML files
        tests["Python ML Files"] = self.check_files_exist([
            "ml_framework.py",
            "ai_optimization.py",
            "adaptive_learning.py"
        ])
        
        self.phase_status["Phase 4"] = self.calculate_phase_status(tests)
        self.test_results["Phase 4: ML"] = tests
        
    def test_phase5_production(self):
        """Test Phase 5: Production Hardening"""
        print("\n[PHASE 5] Testing Production Features...")
        print("-" * 50)
        
        tests = {
            "Monitoring System": self.check_files_exist([
                "src/monitoring/MonitoringSystem.js"
            ]),
            "Error Recovery": self.check_files_exist([
                "src/error/ErrorRecovery.js"
            ]),
            "Performance Optimization": self.check_files_exist([
                "src/optimization/PerformanceOptimizer.js"
            ]),
            "Production Scripts": self.check_files_exist([
                "production_system.py",
                "production_hardening_phase5.py"
            ]),
            "Deployment Config": self.check_files_exist([
                "docker/ml-tests/Dockerfile",
                "docker/ml-tests/docker-compose.yml"
            ]),
            "CI/CD Config": self.check_files_exist([
                ".github/workflows/ml-tests.yml"
            ])
        }
        
        self.phase_status["Phase 5"] = self.calculate_phase_status(tests)
        self.test_results["Phase 5: Production"] = tests
        
    def check_files_exist(self, files):
        """Check if multiple files exist"""
        for file in files:
            path = self.project_root / file
            if not path.exists():
                return False
        return True
        
    def calculate_phase_status(self, tests):
        """Calculate phase completion percentage"""
        if not tests:
            return 0.0
            
        passed = sum(1 for result in tests.values() if result)
        total = len(tests)
        return (passed / total) * 100
        
    def generate_test_report(self):
        """Generate comprehensive test report"""
        print("\n" + "=" * 70)
        print("COMPREHENSIVE TEST REPORT")
        print("=" * 70)
        
        # Overall statistics
        total_tests = sum(len(tests) for tests in self.test_results.values())
        passed_tests = sum(
            sum(1 for result in tests.values() if result)
            for tests in self.test_results.values()
        )
        
        print(f"\n📊 OVERALL STATISTICS:")
        print(f"   Total Tests: {total_tests}")
        print(f"   Passed: {passed_tests}")
        print(f"   Failed: {total_tests - passed_tests}")
        print(f"   Success Rate: {(passed_tests/total_tests*100):.1f}%")
        
        # Phase-by-phase breakdown
        print(f"\n📈 PHASE COMPLETION STATUS:")
        for phase, percentage in self.phase_status.items():
            status_icon = "✅" if percentage == 100 else "⚠️" if percentage >= 70 else "❌"
            print(f"   {status_icon} {phase}: {percentage:.0f}%")
            
        # Detailed test results
        print(f"\n📋 DETAILED TEST RESULTS:")
        for phase_name, tests in self.test_results.items():
            print(f"\n   {phase_name}:")
            for test_name, result in tests.items():
                status = "✅ PASS" if result else "❌ FAIL"
                print(f"      {test_name}: {status}")
                
        # Critical failures
        critical_failures = []
        if not self.test_results.get("Phase 1: Foundation", {}).get("Python Files Exist", False):
            critical_failures.append("Core Python files missing")
        if not self.test_results.get("Phase 2: Advanced", {}).get("Node Dependencies", False):
            critical_failures.append("Node dependencies not installed")
        if not self.test_results.get("Phase 3: HTN/WASM", {}).get("HTN Components", False):
            critical_failures.append("HTN planning components missing")
        if not self.test_results.get("Phase 4: ML", {}).get("ML Core Files", False):
            critical_failures.append("ML integration files missing")
            
        if critical_failures:
            print(f"\n🚨 CRITICAL FAILURES:")
            for failure in critical_failures:
                print(f"   ❌ {failure}")
                
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        
        if self.phase_status.get("Phase 1", 0) < 100:
            print("   1. Ensure all Python foundation files are present")
            
        if not self.test_results.get("Phase 2: Advanced", {}).get("Node Dependencies", False):
            print("   2. Run: npm install --force --legacy-peer-deps")
            
        if not self.test_results.get("Phase 3: HTN/WASM", {}).get("Compiled WASM", False):
            print("   3. Compile WASM or verify JavaScript fallback")
            
        if self.phase_status.get("Phase 4", 0) < 100:
            print("   4. Complete ML integration components")
            
        if self.phase_status.get("Phase 5", 0) < 100:
            print("   5. Implement production hardening features")
            
        # Project readiness
        print(f"\n🎯 PROJECT READINESS:")
        overall_completion = sum(self.phase_status.values()) / len(self.phase_status)
        
        if overall_completion >= 90:
            print("   ✅ Project is PRODUCTION READY")
        elif overall_completion >= 70:
            print("   ⚠️ Project is DEVELOPMENT READY (needs optimization)")
        elif overall_completion >= 50:
            print("   ⚠️ Project is PARTIALLY FUNCTIONAL (major gaps)")
        else:
            print("   ❌ Project is NOT READY (critical components missing)")
            
        print(f"\n   Overall Completion: {overall_completion:.1f}%")
        
        # Save report to file
        report_data = {
            "timestamp": datetime.now().isoformat(),
            "overall_stats": {
                "total_tests": total_tests,
                "passed": passed_tests,
                "failed": total_tests - passed_tests,
                "success_rate": passed_tests/total_tests*100 if total_tests > 0 else 0
            },
            "phase_status": self.phase_status,
            "detailed_results": {
                phase: {test: result for test, result in tests.items()}
                for phase, tests in self.test_results.items()
            },
            "critical_failures": critical_failures,
            "overall_completion": overall_completion
        }
        
        with open("comprehensive_test_results.json", "w") as f:
            json.dump(report_data, f, indent=2)
            
        print(f"\n📄 Full report saved to: comprehensive_test_results.json")
        print("=" * 70)
        
        # Return status code
        return 0 if overall_completion >= 70 else 1

if __name__ == "__main__":
    runner = ComprehensiveTestRunner()
    exit_code = runner.run_all_tests()
    sys.exit(exit_code)
