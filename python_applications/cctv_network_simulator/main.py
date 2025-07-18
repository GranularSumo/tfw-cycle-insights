from .simulator import CCTVSimulator

def main():
    """Starts the application."""

    simulator = CCTVSimulator()
    simulator.start()


if __name__ == "__main__":
    main()