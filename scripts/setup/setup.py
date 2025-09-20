"""
Setup script for Rust Base Builder AI Framework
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
    print("🚀 Setting up Rust Base Builder AI Framework...")
    print("=" * 60)
    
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
        activate_script = "rust_ai_env\\Scripts\\activate"
        pip_command = "rust_ai_env\\Scripts\\pip"
    else:  # macOS/Linux
        activate_script = "source rust_ai_env/bin/activate"
        pip_command = "rust_ai_env/bin/pip"
    
    # Install requirements
    if not run_command(f"{pip_command} install -r requirements.txt", "Installing Python dependencies"):
        sys.exit(1)
    
    # Install Playwright browsers
    if not run_command(f"{pip_command} install playwright", "Installing Playwright"):
        sys.exit(1)
    
    if not run_command(f"{pip_command} install playwright && playwright install chromium", "Installing Playwright browsers"):
        sys.exit(1)
    
    print("\n" + "=" * 60)
    print("🎉 Setup completed successfully!")
    print("=" * 60)
    print("\n📋 Next steps:")
    print("1. Start the Rust Base Builder application:")
    print("   cd path/to/rust-base-builder")
    print("   npm run dev")
    print("\n2. Activate the virtual environment:")
    if os.name == 'nt':
        print("   rust_ai_env\\Scripts\\activate")
    else:
        print("   source rust_ai_env/bin/activate")
    print("\n3. Run the AI framework:")
    print("   python main.py")
    print("\n4. Or run in interactive mode:")
    print("   python main.py --interactive")
    print("\n5. Run tests:")
    print("   python test_automation.py")
    print("\n" + "=" * 60)

if __name__ == "__main__":
    main()
