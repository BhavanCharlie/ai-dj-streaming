#!/usr/bin/env python3
"""
Run all AI DJ components for demo (without Kafka)
This script runs everything needed for the hackathon demo.
"""
import subprocess
import sys
import os

def main():
    print("🎵 AI DJ - Starting Demo Mode")
    print("=" * 50)
    print()
    print("This will start the API server with simulation mode enabled.")
    print("The frontend can connect to receive real-time updates.")
    print()
    print("API Server: http://localhost:8000")
    print("API Docs:   http://localhost:8000/docs")
    print("WebSocket:  ws://localhost:8000/ws")
    print()
    print("=" * 50)
    print()
    
    # Set environment variables for demo mode
    os.environ["SIMULATION_MODE"] = "true"
    os.environ["DEBUG"] = "true"
    
    # Change to the backend directory
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(backend_dir)
    
    # Run the API server
    try:
        subprocess.run([
            sys.executable, "-m", "uvicorn", 
            "api.main:app", 
            "--host", "0.0.0.0",
            "--port", "8000",
            "--reload"
        ])
    except KeyboardInterrupt:
        print("\n👋 Shutting down AI DJ...")


if __name__ == "__main__":
    main()

