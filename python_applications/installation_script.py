import subprocess
import sys

def run_pip_install(packages):
    """Run pip install with given packages"""
    cmd = [sys.executable, "-m", "pip", "install"] + packages
    try:
        subprocess.run(cmd, check=True, capture_output=True, text=True)
        print(f"✓ Successfully installed: {' '.join(packages)}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"✗ Error installing {packages}: {e}")
        print(f"Output: {e.stdout}")
        print(f"Error: {e.stderr}")
        return False

def main():
    print("Starting installation process...")

    print("\n1. Installing rfdetr without dependencies...")
    if not run_pip_install(["rfdetr", "--no-deps"]):
        print("Failed to install rfdetr")
        return False

    print("\n2. Installing rfdetr dependencies...")
    rfdetr_deps = [
        "cython", "pycocotools", "torch", "torchvision", "fairscale",
        "scipy", "timm", "tqdm", "numpy", "accelerate", "transformers",
        "peft", "ninja", "einops", "pandas", "pylabel", "onnx", "supervision"
    ]
    if not run_pip_install(rfdetr_deps):
        print("Failed to install rfdetr dependencies")
        return False

    print("\n3. Installing other requirements...")
    other_requirements = [
        "fastapi[all]>=0.115.0",
        "pydantic>=2.3.0",
        "sqlalchemy>=2.0.0",
        "python-dotenv>=1.0.0",
        "requests>=2.30.0",
        "opencv-python-headless>=4.11.0",
        "ultralytics>=8.0.0",
        "pillow>=9.0.0"
    ]
    if not run_pip_install(other_requirements):
        print("Failed to install other requirements")
        return False

    print("\n✓ All packages installed successfully!")
    return True

if __name__ == "__main__":
    main()