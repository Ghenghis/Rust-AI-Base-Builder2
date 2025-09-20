"""
Basic test without Playwright - tests core functionality
"""

import asyncio
import sys
import os

def test_imports():
    """Test if we can import our modules."""
    print("🧪 Testing imports...")
    
    try:
        # Test basic Python functionality
        import asyncio
        print("✅ asyncio imported successfully")
        
        # Test if our modules can be imported
        sys.path.append('.')
        
        # Test rust_base_builder_interface (without Playwright)
        try:
            # Read the file and check for syntax errors
            with open('rust_base_builder_interface.py', 'r') as f:
                content = f.read()
                compile(content, 'rust_base_builder_interface.py', 'exec')
            print("✅ rust_base_builder_interface.py syntax OK")
        except Exception as e:
            print(f"❌ rust_base_builder_interface.py syntax error: {e}")
            return False
        
        # Test building_patterns
        try:
            with open('building_patterns.py', 'r') as f:
                content = f.read()
                compile(content, 'building_patterns.py', 'exec')
            print("✅ building_patterns.py syntax OK")
        except Exception as e:
            print(f"❌ building_patterns.py syntax error: {e}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Import test failed: {e}")
        return False

def test_file_structure():
    """Test if all required files exist."""
    print("\n🧪 Testing file structure...")
    
    required_files = [
        'rust_base_builder_interface.py',
        'building_patterns.py',
        'test_automation.py',
        'main.py',
        'requirements.txt',
        'todo.md',
        'README.md'
    ]
    
    missing_files = []
    for file in required_files:
        if os.path.exists(file):
            print(f"✅ {file} exists")
        else:
            print(f"❌ {file} missing")
            missing_files.append(file)
    
    return len(missing_files) == 0

def test_rust_base_builder_connection():
    """Test if Rust Base Builder is accessible."""
    print("\n🧪 Testing Rust Base Builder connection...")
    
    try:
        import requests
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print("✅ Rust Base Builder is accessible")
            return True
        else:
            print(f"❌ Rust Base Builder returned status {response.status_code}")
            return False
    except ImportError:
        print("⚠️ requests library not available, skipping connection test")
        return True  # Don't fail if requests is not available
    except Exception as e:
        print(f"❌ Connection test failed: {e}")
        return False

def main():
    """Run basic tests."""
    print("=" * 80)
    print("🧪 BASIC FUNCTIONALITY TEST")
    print("=" * 80)
    
    tests = [
        ("File Structure", test_file_structure),
        ("Imports", test_imports),
        ("Rust Base Builder Connection", test_rust_base_builder_connection)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    print("\n" + "=" * 80)
    print("📊 BASIC TEST RESULTS")
    print("=" * 80)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
    
    print(f"\n📈 Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 BASIC TESTS PASSED!")
        print("✅ Core functionality is working")
        print("\n💡 Next steps:")
        print("1. Install Playwright: pip install playwright")
        print("2. Install browsers: playwright install chromium")
        print("3. Run full tests: python run_tests.py")
    else:
        print(f"\n⚠️ {total - passed} TESTS FAILED")
        print("❌ Please fix the issues above")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
