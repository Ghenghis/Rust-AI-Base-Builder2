"""
Rust Base Builder AI Framework - Setup Validation
Validates that the setup is correct before running tests.
"""

import os
import sys
import subprocess
import importlib.util

def check_python_version():
    """Check Python version."""
    print("🐍 Checking Python version...")
    if sys.version_info < (3, 8):
        print(f"❌ Python {sys.version_info.major}.{sys.version_info.minor} is too old. Need 3.8+")
        return False
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} is compatible")
    return True

def check_virtual_environment():
    """Check if virtual environment exists and is activated."""
    print("\n🔧 Checking virtual environment...")
    
    # Check if we're in a virtual environment
    in_venv = hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix)
    
    if not in_venv:
        print("⚠️ Not in a virtual environment")
        print("💡 Run: python -m venv rust_ai_env")
        print("💡 Then activate it:")
        if os.name == 'nt':
            print("   rust_ai_env\\Scripts\\activate")
        else:
            print("   source rust_ai_env/bin/activate")
        return False
    
    print("✅ Virtual environment is active")
    return True

def check_dependencies():
    """Check if required dependencies are installed."""
    print("\n📦 Checking dependencies...")
    
    required_packages = [
        'playwright',
        'asyncio',
        'pytest'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'asyncio':
                # asyncio is built-in in Python 3.7+
                import asyncio
            else:
                importlib.import_module(package)
            print(f"✅ {package} is installed")
        except ImportError:
            print(f"❌ {package} is missing")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\n💡 Install missing packages:")
        print(f"   pip install {' '.join(missing_packages)}")
        return False
    
    return True

def check_playwright_browsers():
    """Check if Playwright browsers are installed."""
    print("\n🌐 Checking Playwright browsers...")
    
    try:
        result = subprocess.run(['playwright', '--version'], 
                              capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print("✅ Playwright is installed")
            
            # Check if Chromium is installed
            try:
                result = subprocess.run(['playwright', 'install', '--dry-run', 'chromium'], 
                                      capture_output=True, text=True, timeout=10)
                if 'chromium' in result.stdout.lower():
                    print("✅ Chromium browser is available")
                    return True
                else:
                    print("⚠️ Chromium browser not installed")
                    print("💡 Run: playwright install chromium")
                    return False
            except:
                print("⚠️ Could not check browser installation")
                return False
        else:
            print("❌ Playwright not found")
            return False
    except FileNotFoundError:
        print("❌ Playwright command not found")
        return False
    except Exception as e:
        print(f"❌ Error checking Playwright: {e}")
        return False

def check_project_files():
    """Check if all required project files exist."""
    print("\n📁 Checking project files...")
    
    required_files = [
        'rust_base_builder_interface.py',
        'building_patterns.py',
        'test_automation.py',
        'test_phase1.py',
        'main.py',
        'requirements.txt',
        'todo.md',
        'README.md'
    ]
    
    missing_files = []
    
    for file in required_files:
        if os.path.exists(file):
            print(f"✅ {file}")
        else:
            print(f"❌ {file} is missing")
            missing_files.append(file)
    
    if missing_files:
        print(f"\n💡 Missing files: {missing_files}")
        return False
    
    return True

def check_rust_base_builder():
    """Check if Rust Base Builder is accessible."""
    print("\n🎮 Checking Rust Base Builder accessibility...")
    
    try:
        import requests
        response = requests.get("http://localhost:5173", timeout=5)
        if response.status_code == 200:
            print("✅ Rust Base Builder is running at http://localhost:5173")
            return True
    except ImportError:
        print("⚠️ requests library not available for connectivity check")
    except:
        pass
    
    print("⚠️ Rust Base Builder not accessible at http://localhost:5173")
    print("💡 To start Rust Base Builder with Docker:")
    print("   1. Navigate to the rust-base-builder directory")
    print("   2. Run: docker-compose up")
    print("   3. Wait for it to start on http://localhost:5173")
    print("💡 Or start locally:")
    print("   1. Run: npm install")
    print("   2. Run: npm run dev")
    
    return False

def main():
    """Main validation function."""
    print("=" * 80)
    print("🔍 RUST BASE BUILDER AI FRAMEWORK - SETUP VALIDATION")
    print("=" * 80)
    
    checks = [
        ("Python Version", check_python_version),
        ("Virtual Environment", check_virtual_environment),
        ("Dependencies", check_dependencies),
        ("Playwright Browsers", check_playwright_browsers),
        ("Project Files", check_project_files),
        ("Rust Base Builder", check_rust_base_builder)
    ]
    
    results = []
    
    for check_name, check_func in checks:
        try:
            result = check_func()
            results.append((check_name, result))
        except Exception as e:
            print(f"❌ Error in {check_name}: {e}")
            results.append((check_name, False))
    
    print("\n" + "=" * 80)
    print("📊 VALIDATION SUMMARY")
    print("=" * 80)
    
    passed = 0
    total = len(results)
    
    for check_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {check_name}")
        if result:
            passed += 1
    
    print(f"\n📈 Results: {passed}/{total} checks passed")
    
    if passed == total:
        print("\n🎉 ALL CHECKS PASSED!")
        print("✅ Setup is complete and ready for testing")
        print("\n🚀 Next steps:")
        print("1. Run: python run_tests.py")
        print("2. Choose option 2 for full testing")
        print("3. Wait for all tests to complete")
        return True
    else:
        print(f"\n⚠️ {total - passed} CHECKS FAILED")
        print("❌ Please fix the issues above before testing")
        print("\n🔧 Quick fixes:")
        print("1. Run: python setup.py")
        print("2. Start Rust Base Builder: npm run dev")
        print("3. Run this validation again: python validate_setup.py")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
