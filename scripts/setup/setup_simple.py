"""
Simplified setup script for Python 3.13 compatibility
"""

import subprocess
import sys
import os

def run_command(command, description):
    """Run a command and handle errors."""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e}")
        print(f"Error output: {e.stderr}")
        return False

def main():
    """Main setup function."""
    print("🚀 Setting up Rust Base Builder AI Framework (Python 3.13 Compatible)...")
    print("=" * 80)
    
    # Check Python version
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        sys.exit(1)
    
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} detected")
    
    # Create virtual environment
    if not os.path.exists("rust_ai_env"):
        if not run_command("python -m venv rust_ai_env", "Creating virtual environment"):
            sys.exit(1)
    else:
        print("✅ Virtual environment already exists")
    
    # Determine activation script
    if os.name == 'nt':  # Windows
        pip_command = "rust_ai_env\\Scripts\\pip"
    else:  # macOS/Linux
        pip_command = "rust_ai_env/bin/pip"
    
    # Install basic dependencies first
    basic_deps = [
        "requests==2.31.0",
        "pytest==7.4.3",
        "pytest-asyncio==0.21.1"
    ]
    
    for dep in basic_deps:
        if not run_command(f"{pip_command} install {dep}", f"Installing {dep}"):
            print(f"⚠️ Failed to install {dep}, continuing...")
    
    # Try to install Playwright with pre-built wheels
    print("🔄 Installing Playwright (this may take a few minutes)...")
    if not run_command(f"{pip_command} install playwright", "Installing Playwright"):
        print("⚠️ Playwright installation failed, trying alternative approach...")
        # Try installing without dependencies first
        run_command(f"{pip_command} install --no-deps playwright", "Installing Playwright without dependencies")
    
    # Install Playwright browsers
    print("🔄 Installing Playwright browsers...")
    if not run_command(f"{pip_command} install playwright && playwright install chromium", "Installing Playwright browsers"):
        print("⚠️ Browser installation failed, but we can continue...")
    
    print("\n" + "=" * 80)
    print("🎉 Setup completed!")
    print("=" * 80)
    print("\n📋 Next steps:")
    print("1. Activate the virtual environment:")
    print("   rust_ai_env\\Scripts\\activate")
    print("\n2. Start the Rust Base Builder application:")
    print("   npm run dev")
    print("\n3. Run the validation:")
    print("   python validate_setup.py")
    print("\n4. If validation passes, run tests:")
    print("   python run_tests.py")
    print("\n" + "=" * 80)

if __name__ == "__main__":
    main()
