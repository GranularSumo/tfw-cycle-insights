import random
import time
from .simulator import CCTVSimulator

def main():
    """Starts the application."""
    
    # Seed random with current time to ensure different behavior each run
    random.seed(time.time())
    
    simulator = CCTVSimulator()
    simulator.start()


if __name__ == "__main__":
    main()