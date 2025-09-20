#!/usr/bin/env python3
"""
Rust Base Builder - Project Diagnostic Tool
Checks the current state of the project and identifies issues
"""

import os
import sys
import json
import subprocess
from pathlib import Path

class ProjectDiagnostic:
    def __init__(self):
        self.issues = []
        self.warnings = []
        self.successes = []
        
    def check_environment(self):
        """Check if required tools are installed"""
        print("🔍 Checking Environment...")
        
        # Check Node.js
        try:
            result = subprocess.run(['node', '--version'], capture_output=True, text=True)
            if result.returncode == 0:
                self.successes.append(f"✅ Node.js installed: {result.stdout.strip()}")
            else:
                self.issues.append("❌ Node.js not working properly")
        except FileNotFoundError:
            self.issues.append("❌ Node.js not installed")
            
        # Check Python
        py_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
        self.successes.append(f"✅ Python installed: {py_version}")
        
        # Check npm
        try:
            result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
            if result.returncode == 0:
                self.successes.append(f"✅ npm installed: {result.stdout.strip()}")
            else:
                self.issues.append("❌ npm not working properly")
        except FileNotFoundError:
            self.issues.append("❌ npm not installed")
            
    def check_dependencies(self):
        """Check if dependencies are installed"""
        print("\n🔍 Checking Dependencies...")
        
        # Check node_modules
        if os.path.exists("node_modules"):
            # Count packages
            packages = len(os.listdir("node_modules"))
            if packages > 50:  # Rough estimate
                self.successes.append(f"✅ NPM packages installed ({packages} packages)")
            else:
                self.warnings.append(f"⚠️ Only {packages} NPM packages found (expected more)")
        else:
            self.issues.append("❌ node_modules not found - run 'npm install'")
            
        # Check Python packages
        try:
            import playwright
            self.successes.append("✅ Playwright installed")
        except ImportError:
            self.warnings.append("⚠️ Playwright not installed")
            
        try:
            import websockets
            self.successes.append("✅ WebSockets installed")
        except ImportError:
            self.issues.append("❌ WebSockets not installed")
            
        try:
            import pytest
            self.successes.append("✅ pytest installed")
        except ImportError:
            self.warnings.append("⚠️ pytest not installed")
            
    def check_files(self):
        """Check for critical files"""
        print("\n🔍 Checking Critical Files...")
        
        critical_files = [
            "package.json",
            "vite.config.mjs",
            "tsconfig.json",
            "requirements.txt",
            "src/App.tsx",
            "src/main.tsx",
            "index.html"
        ]
        
        for file in critical_files:
            if os.path.exists(file):
                self.successes.append(f"✅ {file} exists")
            else:
                self.issues.append(f"❌ {file} missing")
                
    def check_duplicates(self):
        """Check for duplicate files that need consolidation"""
        print("\n🔍 Checking for Duplicate Files...")
        
        duplicates = [
            ("src/ai/utility/UtilityAI.js", "src/ai/utility/UtilityAI_FIXED.js", "src/ai/utility/UtilityAI_refactored.js"),
            ("src/ai/htn/HTNPlanner.js", "src/ai/htn/HTNPlanner_FIXED.js"),
            ("src/ai/RustAIFramework.js", "src/ai/RustAIFramework_fixed.js"),
            ("websocket_bridge_server.py", "websocket_bridge_server_fixed.py")
        ]
        
        for group in duplicates:
            existing = [f for f in group if os.path.exists(f)]
            if len(existing) > 1:
                self.warnings.append(f"⚠️ Multiple versions found: {', '.join(existing)}")
                
    def check_test_results(self):
        """Check test results"""
        print("\n🔍 Checking Test Results...")
        
        if os.path.exists("test_results.json"):
            with open("test_results.json", "r") as f:
                results = json.load(f)
                
            failed = []
            passed = []
            
            for test_name, test_data in results.items():
                if test_data.get("passed"):
                    passed.append(test_name)
                else:
                    failed.append(test_name)
                    
            if passed:
                self.successes.append(f"✅ {len(passed)} tests passed")
            if failed:
                self.issues.append(f"❌ {len(failed)} tests failed: {', '.join(failed)}")
        else:
            self.warnings.append("⚠️ No test results found")
            
    def generate_report(self):
        """Generate diagnostic report"""
        print("\n" + "="*60)
        print("📊 DIAGNOSTIC REPORT")
        print("="*60)
        
        if self.successes:
            print("\n✅ WORKING:")
            for item in self.successes:
                print(f"  {item}")
                
        if self.warnings:
            print("\n⚠️ WARNINGS:")
            for item in self.warnings:
                print(f"  {item}")
                
        if self.issues:
            print("\n❌ ISSUES:")
            for item in self.issues:
                print(f"  {item}")
                
        # Overall status
        print("\n" + "="*60)
        if not self.issues:
            print("🎉 PROJECT STATUS: Ready to run!")
            print("\nNext steps:")
            print("1. Start WebSocket server: python websocket_bridge_server_fixed.py")
            print("2. Start dev server: npm run dev")
            print("3. Open browser: http://localhost:5173")
        elif len(self.issues) <= 3:
            print("⚠️ PROJECT STATUS: Minor issues detected")
            print("\nRecommended actions:")
            print("1. Fix the issues listed above")
            print("2. Run COMPLETE_SETUP.bat")
        else:
            print("❌ PROJECT STATUS: Major issues detected")
            print("\nRequired actions:")
            print("1. Run COMPLETE_SETUP.bat")
            print("2. Fix all issues listed above")
            print("3. Review TODO5.md for detailed instructions")
            
        print("="*60)

def main():
    print("🚀 Rust Base Builder - Project Diagnostic Tool")
    print("="*60)
    
    diagnostic = ProjectDiagnostic()
    diagnostic.check_environment()
    diagnostic.check_dependencies()
    diagnostic.check_files()
    diagnostic.check_duplicates()
    diagnostic.check_test_results()
    diagnostic.generate_report()

if __name__ == "__main__":
    main()