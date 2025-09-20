"""
Rust Base Builder AI Framework - Test Runner
Guides you through testing Phase 1 before proceeding to Phase 2.
"""
        from rust_base_builder_interface import RustBaseBuilderInterface


import asyncio
import sys
import os
import subprocess
import time

def print_banner():
    """Print test runner banner."""
    print("=" * 80)
    print("🧪 RUST BASE BUILDER AI FRAMEWORK - PHASE 1 TESTING")
    print("=" * 80)
    print("This script will test all Phase 1 functionality to ensure")
    print("100% working before proceeding to Phase 2.")
    print("=" * 80)

def check_prerequisites():
    """Check if prerequisites are met."""
    print("\n🔍 Checking prerequisites...")
    
    # Check Python version
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        return False
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} detected")
    
    # Check if virtual environment exists
    if not os.path.exists("rust_ai_env"):
        print("❌ Virtual environment not found. Run 'python setup.py' first")
        return False
    print("✅ Virtual environment found")
    
    # Check if required files exist
    required_files = [
        'rust_base_builder_interface.py',
        'building_patterns.py',
        'test_phase1.py',
        'main.py'
    ]
    
    missing_files = []
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print(f"❌ Missing files: {missing_files}")
        return False
    print("✅ All required files found")
    
    return True

def check_rust_base_builder():
    """Check if Rust Base Builder is accessible."""
    print("\n🌐 Checking Rust Base Builder accessibility...")
    
    try:
        import requests
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code == 200:
            print("✅ Rust Base Builder is running at http://localhost:3000")
            return True
    except:
        pass
    
    print("⚠️ Rust Base Builder not accessible at http://localhost:3000")
    print("💡 Please start Rust Base Builder:")
    print("   1. Navigate to the rust-base-builder directory")
    print("   2. Run: npm run dev")
    print("   3. Wait for it to start on http://localhost:3000")
    
    choice = input("\nContinue anyway? (y/n): ").lower().strip()
    return choice == 'y'

def run_quick_test():
    """Run a quick connectivity test."""
    print("\n🚀 Running quick connectivity test...")
    
    try:
        # Import and test basic connection
        
        async def quick_test():
            interface = RustBaseBuilderInterface()
            try:
                success = await interface.connect(headless=True)
                if success:
                    print("✅ Quick test passed - connection successful")
                    return True
                else:
                    print("❌ Quick test failed - connection failed")
                    return False
            finally:
                await interface.close()
        
        result = asyncio.run(quick_test())
        return result
        
    except Exception as e:
        print(f"❌ Quick test failed with error: {e}")
        return False

def run_full_tests():
    """Run full Phase 1 test suite."""
    print("\n🧪 Running full Phase 1 test suite...")
    print("This will take a few minutes and will open a browser window.")
    print("Please do not close the browser during testing.")
    
    choice = input("\nContinue with full testing? (y/n): ").lower().strip()
    if choice != 'y':
        print("❌ Full testing cancelled")
        return False
    
    try:
        # Run the comprehensive test suite
        result = subprocess.run([sys.executable, "test_phase1.py"], 
                              capture_output=True, text=True)
        
        print("\n" + "=" * 80)
        print("📊 TEST RESULTS")
        print("=" * 80)
        print(result.stdout)
        
        if result.stderr:
            print("\n⚠️ ERRORS/WARNINGS:")
            print(result.stderr)
        
        return result.returncode == 0
        
    except Exception as e:
        print(f"❌ Error running tests: {e}")
        return False

def main():
    """Main test runner function."""
    print_banner()
    
    # Step 1: Check prerequisites
    if not check_prerequisites():
        print("\n❌ Prerequisites not met. Please fix the issues above.")
        sys.exit(1)
    
    # Step 2: Check Rust Base Builder
    if not check_rust_base_builder():
        print("\n❌ Cannot proceed without Rust Base Builder running.")
        sys.exit(1)
    
    # Step 3: Run quick test
    print("\n" + "=" * 80)
    print("🎯 TESTING OPTIONS")
    print("=" * 80)
    print("1. Quick Test - Fast connectivity test only")
    print("2. Full Test Suite - Complete Phase 1 testing")
    print("3. Skip Testing - Proceed without testing (NOT RECOMMENDED)")
    print("=" * 80)
    
    choice = input("\nSelect option (1-3): ").strip()
    
    if choice == "1":
        if run_quick_test():
            print("\n✅ Quick test passed! Basic functionality is working.")
            print("💡 For complete validation, run option 2 (Full Test Suite)")
        else:
            print("\n❌ Quick test failed. Please check your setup.")
            sys.exit(1)
    
    elif choice == "2":
        if run_full_tests():
            print("\n🎉 FULL TEST SUITE PASSED!")
            print("✅ Phase 1 is 100% working and ready for Phase 2!")
            print("\n📋 Next steps:")
            print("1. Review the test results above")
            print("2. Update todo.md to mark Phase 1 as complete")
            print("3. Proceed to Phase 2: State Integration")
        else:
            print("\n❌ FULL TEST SUITE FAILED!")
            print("🚫 Must fix issues before proceeding to Phase 2")
            print("\n📋 Troubleshooting:")
            print("1. Check that Rust Base Builder is running correctly")
            print("2. Verify all dependencies are installed")
            print("3. Check the test_results.log file for details")
            sys.exit(1)
    
    elif choice == "3":
        print("\n⚠️ WARNING: Skipping testing is not recommended!")
        print("Proceeding without validation may cause issues in Phase 2.")
        confirm = input("Are you sure? (yes/no): ").lower().strip()
        if confirm != "yes":
            print("❌ Testing cancelled")
            sys.exit(1)
        print("⚠️ Proceeding without testing...")
    
    else:
        print("❌ Invalid choice")
        sys.exit(1)
    
    print("\n🎯 Testing complete!")

if __name__ == "__main__":
    main()
