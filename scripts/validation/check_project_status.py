"""
Rust Base Builder - Status Verification Script
==============================================
Checks the current status of all critical components and phases.
"""

import os
import json
import subprocess
from pathlib import Path
from datetime import datetime

class ProjectStatusChecker:
    def __init__(self):
        self.project_root = Path(".")
        self.issues = []
        self.warnings = []
        self.successes = []
        
    def check_all(self):
        """Run all status checks"""
        print("=" * 60)
        print("RUST BASE BUILDER - COMPREHENSIVE STATUS CHECK")
        print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 60)
        
        # Check each component
        self.check_node_dependencies()
        self.check_python_dependencies()
        self.check_websocket_bridge()
        self.check_wasm_compilation()
        self.check_ml_models()
        self.check_test_results()
        self.check_critical_files()
        self.check_phase_completion()
        
        # Generate report
        self.generate_report()
        
    def check_node_dependencies(self):
        """Check if Node.js dependencies are installed"""
        print("\n[1/8] Checking Node.js dependencies...")
        
        node_modules = self.project_root / "node_modules"
        package_json = self.project_root / "package.json"
        
        if not node_modules.exists():
            self.issues.append("❌ node_modules directory does not exist")
        elif not any(node_modules.iterdir()):
            self.issues.append("❌ node_modules is empty - run: npm install --force --legacy-peer-deps")
        else:
            # Count installed packages
            package_count = len(list(node_modules.iterdir()))
            if package_count < 10:
                self.warnings.append(f"⚠️ Only {package_count} packages installed (expected 40+)")
            else:
                self.successes.append(f"✅ Node dependencies installed ({package_count} packages)")
                
    def check_python_dependencies(self):
        """Check Python dependencies"""
        print("[2/8] Checking Python dependencies...")
        
        try:
            # Check key imports
            missing_packages = []
            required = ['playwright', 'pytest', 'requests', 'websockets']
            
            for package in required:
                try:
                    __import__(package)
                except ImportError:
                    missing_packages.append(package)
                    
            if missing_packages:
                self.issues.append(f"❌ Missing Python packages: {', '.join(missing_packages)}")
                self.issues.append("   Run: pip install -r requirements.txt")
            else:
                self.successes.append("✅ Python dependencies installed")
        except Exception as e:
            self.warnings.append(f"⚠️ Could not check Python dependencies: {e}")
            
    def check_websocket_bridge(self):
        """Check WebSocket bridge status"""
        print("[3/8] Checking WebSocket bridge...")
        
        ws_server = self.project_root / "websocket_bridge_server_fixed.py"
        ws_log = self.project_root / "websocket_bridge.log"
        
        if not ws_server.exists():
            self.issues.append("❌ WebSocket bridge server file missing")
        else:
            # Check if builders can be imported
            try:
                with open(ws_server, 'r') as f:
                    content = f.read()
                    if 'MockBuilder' in content and 'builders_loaded = []' in content:
                        self.warnings.append("⚠️ WebSocket using mock builders (actual builders not loading)")
            except:
                pass
                
        if ws_log.exists() and ws_log.stat().st_size == 0:
            self.warnings.append("⚠️ WebSocket log file is empty (logging may not be working)")
            
    def check_wasm_compilation(self):
        """Check WASM compilation status"""
        print("[4/8] Checking WASM compilation...")
        
        wasm_dir = self.project_root / "src" / "ai" / "wasm"
        public_dir = self.project_root / "public"
        
        # Check for WASM source files
        if not (wasm_dir / "Cargo.toml").exists():
            self.warnings.append("⚠️ WASM Cargo.toml missing")
        if not (wasm_dir / "lib.rs").exists():
            self.warnings.append("⚠️ WASM lib.rs missing")
            
        # Check for compiled WASM
        wasm_files = list(public_dir.glob("*.wasm"))
        if not wasm_files:
            self.issues.append("❌ No compiled WASM files found")
            self.issues.append("   Run: python build_wasm.py OR use JavaScript fallback")
        else:
            self.successes.append(f"✅ WASM compiled ({len(wasm_files)} files)")
            
    def check_ml_models(self):
        """Check ML model status"""
        print("[5/8] Checking ML models...")
        
        ml_dir = self.project_root / "src" / "ai" / "ml"
        
        # Check key ML files
        ml_files = {
            "MLIntegrationV2.js": ml_dir / "MLIntegrationV2.js",
            "GameMLModels.js": ml_dir / "GameMLModels.js",
            "QLearningAgent.js": ml_dir / "reinforcement-learning" / "QLearningAgentV3.js"
        }
        
        missing = []
        for name, path in ml_files.items():
            if not path.exists():
                missing.append(name)
                
        if missing:
            self.issues.append(f"❌ Missing ML files: {', '.join(missing)}")
        else:
            self.successes.append("✅ ML framework files present")
            
        # Check for trained models
        model_files = list(ml_dir.glob("*.model")) + list(ml_dir.glob("*.weights"))
        if not model_files:
            self.warnings.append("⚠️ No trained ML models found (using mock models)")
            
    def check_test_results(self):
        """Check test results"""
        print("[6/8] Checking test results...")
        
        test_results = self.project_root / "test_results.json"
        
        if test_results.exists():
            try:
                with open(test_results, 'r') as f:
                    results = json.load(f)
                    
                failed_tests = []
                for test_name, test_data in results.items():
                    if not test_data.get('passed', False):
                        failed_tests.append(test_name)
                        
                if failed_tests:
                    self.issues.append(f"❌ Failed tests: {', '.join(failed_tests)}")
                else:
                    self.successes.append("✅ All tests passing")
            except:
                self.warnings.append("⚠️ Could not parse test results")
        else:
            self.warnings.append("⚠️ No test results file found")
            
    def check_critical_files(self):
        """Check for critical missing files"""
        print("[7/8] Checking critical files...")
        
        critical_files = {
            "Main entry": "main.py",
            "WebSocket bridge": "websocket_bridge_server_fixed.py",
            "Package.json": "package.json",
            "Requirements": "requirements.txt",
            "Vite config": "vite.config.mjs",
            "TypeScript config": "tsconfig.json"
        }
        
        missing = []
        for name, file in critical_files.items():
            if not (self.project_root / file).exists():
                missing.append(f"{name} ({file})")
                
        if missing:
            self.issues.append(f"❌ Missing critical files: {', '.join(missing)}")
        else:
            self.successes.append("✅ All critical files present")
            
    def check_phase_completion(self):
        """Check phase completion status"""
        print("[8/8] Checking phase completion...")
        
        phases = {
            "Phase 1 (Foundation)": ["rust_base_builder_interface.py", "building_patterns.py"],
            "Phase 2 (Advanced)": ["src/ai/utility/UtilityAI.js", "src/ai/RustAIFramework.js"],
            "Phase 3 (HTN/WASM)": ["src/ai/htn/HTNPlanner.js", "src/ai/wasm/WASMBindings.js"],
            "Phase 4 (ML)": ["src/ai/ml/MLIntegrationV2.js", "src/ai/ml/GameMLModels.js"],
            "Phase 5 (Production)": ["src/monitoring/MonitoringSystem.js", "src/error/ErrorRecovery.js"]
        }
        
        for phase, files in phases.items():
            missing = []
            for file in files:
                if not (self.project_root / file).exists():
                    missing.append(file.split('/')[-1])
                    
            if missing:
                self.warnings.append(f"⚠️ {phase} incomplete - missing: {', '.join(missing)}")
            else:
                self.successes.append(f"✅ {phase} files present")
                
    def generate_report(self):
        """Generate final status report"""
        print("\n" + "=" * 60)
        print("STATUS REPORT SUMMARY")
        print("=" * 60)
        
        # Critical Issues
        if self.issues:
            print(f"\n🚨 CRITICAL ISSUES ({len(self.issues)}):")
            for issue in self.issues:
                print(f"   {issue}")
        else:
            print("\n✅ No critical issues found!")
            
        # Warnings
        if self.warnings:
            print(f"\n⚠️ WARNINGS ({len(self.warnings)}):")
            for warning in self.warnings:
                print(f"   {warning}")
                
        # Successes
        if self.successes:
            print(f"\n✅ WORKING COMPONENTS ({len(self.successes)}):")
            for success in self.successes:
                print(f"   {success}")
                
        # Overall Status
        print("\n" + "=" * 60)
        total_issues = len(self.issues) + len(self.warnings)
        
        if len(self.issues) == 0:
            print("🎉 PROJECT STATUS: Ready to Run!")
            print("   Run: npm run dev")
        elif len(self.issues) <= 3:
            print("⚠️ PROJECT STATUS: Minor fixes needed")
            print("   Run: RUN_COMPLETE_FIX.bat")
        else:
            print("❌ PROJECT STATUS: Major fixes required")
            print("   Follow TODO5.md action plan")
            
        print("=" * 60)
        
        # Save report
        report = {
            "timestamp": datetime.now().isoformat(),
            "critical_issues": self.issues,
            "warnings": self.warnings,
            "successes": self.successes,
            "ready_to_run": len(self.issues) == 0
        }
        
        with open("status_check_report.json", "w") as f:
            json.dump(report, f, indent=2)
            
        print(f"\n📄 Detailed report saved to: status_check_report.json")
        print(f"📋 Action items saved to: TODO5.md")

if __name__ == "__main__":
    checker = ProjectStatusChecker()
    checker.check_all()
