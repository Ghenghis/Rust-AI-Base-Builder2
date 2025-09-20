"""
Comprehensive Status Check and Fix Script
Verifies all phases and provides detailed status
"""

import os
import sys
import json
from pathlib import Path
import subprocess
import importlib.util

class ProjectStatusChecker:
    def __init__(self):
        self.root = Path.cwd()
        self.status = {
            "phase1": {"complete": False, "issues": []},
            "phase2": {"complete": False, "issues": []},
            "phase3": {"complete": False, "issues": []},
            "phase4": {"complete": False, "issues": []},
            "phase5": {"complete": False, "issues": []}
        }
        
    def check_phase1(self):
        """Check Phase 1: Python Automation"""
        print("\n🔍 Checking Phase 1: Python Automation...")
        
        required_files = [
            'rust_base_builder_interface.py',
            'building_patterns.py',
            'ai_builder.py',
            'interactive_builder.py',
            'pattern_based_builder.py'
        ]
        
        issues = []
        for file in required_files:
            if not (self.root / file).exists():
                issues.append(f"Missing: {file}")
        
        # Try importing key modules
        try:
            spec = importlib.util.spec_from_file_location(
                "rust_base_builder_interface",
                self.root / "rust_base_builder_interface.py"
            )
            if spec and spec.loader:
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)
                print("  ✅ Python modules import successfully")
        except Exception as e:
            issues.append(f"Import error: {str(e)[:50]}")
        
        # Check for playwright
        try:
            import playwright
            print("  ✅ Playwright installed")
        except:
            issues.append("Playwright not installed")
        
        self.status["phase1"]["complete"] = len(issues) == 0
        self.status["phase1"]["issues"] = issues
        
        if issues:
            print(f"  ❌ Phase 1 has {len(issues)} issues")
        else:
            print("  ✅ Phase 1 is complete")
        
        return len(issues) == 0
    
    def check_phase2(self):
        """Check Phase 2: GOBT + Utility AI"""
        print("\n🔍 Checking Phase 2: GOBT + Utility AI...")
        
        issues = []
        
        # Check JavaScript files
        js_files = [
            'src/ai/utility/UtilityAI.js',
            'src/ai/behavior-tree/BehaviorTree.js',
            'src/ai/RustAIFramework.js'
        ]
        
        for file in js_files:
            if not (self.root / file).exists():
                # Try alternative paths
                alt_file = file.replace('BehaviorTree.js', 'BehaviorTreeCore.js')
                if not (self.root / alt_file).exists():
                    issues.append(f"Missing: {file}")
        
        # Check WebSocket bridge
        ws_files = [
            'websocket_bridge_server.py',
            'websocket_bridge_server_fixed.py'
        ]
        
        ws_found = False
        for file in ws_files:
            if (self.root / file).exists():
                ws_found = True
                break
        
        if not ws_found:
            issues.append("No WebSocket bridge server found")
        else:
            print("  ✅ WebSocket bridge present")
        
        # Check node_modules
        if not (self.root / 'node_modules').exists():
            issues.append("Node modules not installed")
        else:
            print("  ✅ Node modules installed")
        
        self.status["phase2"]["complete"] = len(issues) == 0
        self.status["phase2"]["issues"] = issues
        
        if issues:
            print(f"  ❌ Phase 2 has {len(issues)} issues")
        else:
            print("  ✅ Phase 2 is complete")
        
        return len(issues) == 0
    
    def check_phase3(self):
        """Check Phase 3: HTN + WebAssembly"""
        print("\n🔍 Checking Phase 3: HTN + WebAssembly...")
        
        issues = []
        
        # Check HTN files
        htn_files = [
            'src/ai/htn/HTNPlanner.js',
            'src/ai/htn/HTNOperators.js'
        ]
        
        for file in htn_files:
            if not (self.root / file).exists():
                # Check alternatives
                alt_file = file.replace('.js', '_complete.js')
                if not (self.root / alt_file).exists():
                    issues.append(f"Missing: {file}")
        
        # Check WASM or fallback
        wasm_files = [
            'src/ai/wasm/bindings.js',
            'src/ai/wasm/fallback.js',
            'public/wasm/spatial_core.js'
        ]
        
        wasm_found = False
        for file in wasm_files:
            if (self.root / file).exists():
                wasm_found = True
                break
        
        if not wasm_found:
            issues.append("No WASM implementation or fallback")
        else:
            print("  ✅ WASM/fallback present")
        
        self.status["phase3"]["complete"] = len(issues) == 0
        self.status["phase3"]["issues"] = issues
        
        if issues:
            print(f"  ❌ Phase 3 has {len(issues)} issues")
        else:
            print("  ✅ Phase 3 is complete")
        
        return len(issues) == 0
    
    def check_phase4(self):
        """Check Phase 4: ML Integration"""
        print("\n🔍 Checking Phase 4: ML Integration...")
        
        issues = []
        
        # Check ML files
        ml_files = [
            'src/ai/ml/GameMLModels.js',
            'src/ai/ml/reinforcement-learning/QLearningAgent.js',
            'src/ai/ml/training/TrainingPipeline.js'
        ]
        
        for file in ml_files:
            if not (self.root / file).exists():
                # Check alternatives
                alt_file = file.replace('.js', '_fixed.js').replace('.js', '_complete.js')
                if not (self.root / alt_file).exists():
                    issues.append(f"Missing: {file}")
        
        # Check for ML integration
        ml_integration_files = [
            'src/ai/ml/MLGameIntegration.js',
            'ml_framework.py'
        ]
        
        ml_found = False
        for file in ml_integration_files:
            if (self.root / file).exists():
                ml_found = True
                break
        
        if not ml_found:
            issues.append("No ML integration found")
        else:
            print("  ✅ ML integration present")
        
        self.status["phase4"]["complete"] = len(issues) == 0
        self.status["phase4"]["issues"] = issues
        
        if issues:
            print(f"  ❌ Phase 4 has {len(issues)} issues")
        else:
            print("  ✅ Phase 4 is complete")
        
        return len(issues) == 0
    
    def check_phase5(self):
        """Check Phase 5: Production Features"""
        print("\n🔍 Checking Phase 5: Production Features...")
        
        issues = []
        
        # Check production files
        prod_files = [
            'src/monitoring/MonitoringSystem.js',
            'src/error/ErrorRecovery.js',
            'src/optimization/PerformanceOptimizer.js'
        ]
        
        for file in prod_files:
            if not (self.root / file).exists():
                issues.append(f"Missing: {file}")
        
        # Check deployment files
        deploy_files = [
            'scripts/deploy.js',
            'src/deployment.js',
            'docker-compose.yml',
            'Dockerfile'
        ]
        
        deploy_found = False
        for file in deploy_files:
            if (self.root / file).exists():
                deploy_found = True
                break
        
        if not deploy_found:
            issues.append("No deployment configuration")
        else:
            print("  ✅ Deployment config present")
        
        self.status["phase5"]["complete"] = len(issues) == 0
        self.status["phase5"]["issues"] = issues
        
        if issues:
            print(f"  ❌ Phase 5 has {len(issues)} issues")
        else:
            print("  ✅ Phase 5 is complete")
        
        return len(issues) == 0
    
    def generate_report(self):
        """Generate detailed status report"""
        print("\n" + "="*60)
        print("PROJECT STATUS REPORT")
        print("="*60)
        
        # Calculate overall completion
        complete_phases = sum(1 for p in self.status.values() if p["complete"])
        total_phases = len(self.status)
        completion_pct = (complete_phases / total_phases) * 100
        
        print(f"\n📊 Overall Completion: {completion_pct:.0f}%")
        print(f"   Phases Complete: {complete_phases}/{total_phases}")
        
        # Detailed phase status
        print("\n📋 Detailed Phase Status:\n")
        
        phase_names = {
            "phase1": "Phase 1: Python Automation",
            "phase2": "Phase 2: GOBT + Utility AI",
            "phase3": "Phase 3: HTN + WebAssembly",
            "phase4": "Phase 4: ML Integration",
            "phase5": "Phase 5: Production Features"
        }
        
        for phase, name in phase_names.items():
            data = self.status[phase]
            status = "✅ COMPLETE" if data["complete"] else "❌ INCOMPLETE"
            print(f"{name}")
            print(f"  Status: {status}")
            
            if data["issues"]:
                print(f"  Issues ({len(data['issues'])}):")
                for issue in data["issues"][:3]:  # Show first 3 issues
                    print(f"    - {issue}")
                if len(data["issues"]) > 3:
                    print(f"    ... and {len(data['issues']) - 3} more")
            print()
        
        # Critical actions needed
        print("🚨 Critical Actions Needed:")
        
        critical_actions = []
        
        if not self.status["phase1"]["complete"]:
            critical_actions.append("Install Python dependencies: pip install -r requirements.txt")
        
        if not self.status["phase2"]["complete"]:
            critical_actions.append("Install Node dependencies: npm install --force")
            critical_actions.append("Start WebSocket: python websocket_bridge_server.py")
        
        if not critical_actions:
            critical_actions.append("All critical components are in place!")
        
        for i, action in enumerate(critical_actions, 1):
            print(f"  {i}. {action}")
        
        # Next steps
        print("\n📝 Next Steps:")
        print("  1. Run: COMPLETE_FIX_AND_TEST.bat")
        print("  2. Start dev server: npm run dev")
        print("  3. Open browser: http://localhost:5173")
        
        # Save report
        report_file = self.root / "STATUS_REPORT.json"
        with open(report_file, 'w') as f:
            json.dump(self.status, f, indent=2)
        
        print(f"\n📄 Detailed report saved to: {report_file}")
        
        return completion_pct
    
    def run(self):
        """Run all checks"""
        print("="*60)
        print("RUST BASE BUILDER - STATUS CHECK")
        print("="*60)
        
        # Check each phase
        self.check_phase1()
        self.check_phase2()
        self.check_phase3()
        self.check_phase4()
        self.check_phase5()
        
        # Generate report
        completion = self.generate_report()
        
        if completion == 100:
            print("\n🎉 PROJECT IS COMPLETE AND READY!")
        elif completion >= 80:
            print("\n⚠️ PROJECT IS MOSTLY COMPLETE - Minor fixes needed")
        elif completion >= 60:
            print("\n🔧 PROJECT NEEDS WORK - Several components missing")
        else:
            print("\n❌ PROJECT IS INCOMPLETE - Major work required")

if __name__ == "__main__":
    checker = ProjectStatusChecker()
    checker.run()
