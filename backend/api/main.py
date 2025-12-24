"""
FastAPI Server for AI DJ
Provides REST API and WebSocket connections for real-time updates
"""
import json
import asyncio
from datetime import datetime
from typing import List, Optional, Set
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import app_config, kafka_config
from services.mood_engine import mood_engine, MoodState
from services.music_recommender import music_recommender


# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        print(f"📱 Client connected. Total: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)
        print(f"📱 Client disconnected. Total: {len(self.active_connections)}")
    
    async def broadcast(self, message: dict):
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        for conn in disconnected:
            self.active_connections.discard(conn)


manager = ConnectionManager()


# Background task for demo simulation
async def demo_simulation():
    """Simulate data for demo purposes"""
    from producers.biometric_producer import BiometricProducer
    from producers.behavior_producer import BehaviorProducer
    from producers.location_producer import LocationProducer
    
    # Create in-memory simulators (no Kafka needed for demo)
    biometric = BiometricProducer()
    behavior = BehaviorProducer()
    location = LocationProducer()
    
    while True:
        try:
            # Generate signals
            biometric.simulate_activity_transition()
            bio_signal = {
                "metrics": biometric.simulate_heart_rate(),
                "activity_detected": biometric.current_activity,
            }
            mood_engine.add_biometric_signal(bio_signal)
            
            # Behavior
            behavior_events = behavior.simulate_behavior()
            if behavior_events:
                for event in behavior_events:
                    mood_engine.add_behavior_signal({"event": event})
            
            # Location (less frequent)
            if datetime.utcnow().second % 5 == 0:
                location.simulate_location_transition()
                loc_signal = {
                    "location": {"name": location.current_location},
                    "time_context": {"time_of_day": location.get_time_of_day()},
                }
                mood_engine.add_location_signal(loc_signal)
            
            # Infer mood and get recommendations
            mood = mood_engine.infer_mood_sync()
            playlist = music_recommender.update_playlist(mood)
            
            # Broadcast to all connected clients
            await manager.broadcast({
                "type": "update",
                "timestamp": datetime.utcnow().isoformat(),
                "biometrics": {
                    "heart_rate": bio_signal["metrics"]["heart_rate"],
                    "hrv": bio_signal["metrics"]["hrv_ms"],
                    "activity": bio_signal["activity_detected"],
                },
                "mood": mood.to_dict(),
                "playlist": playlist,
                "current_track": playlist.get("now_playing"),
            })
            
            await asyncio.sleep(1)
            
        except Exception as e:
            print(f"Simulation error: {e}")
            await asyncio.sleep(1)


# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting AI DJ API Server...")
    
    # Start demo simulation in background
    if app_config.simulation_mode:
        asyncio.create_task(demo_simulation())
        print("🎮 Demo simulation mode enabled")
    
    yield
    
    # Shutdown
    print("👋 Shutting down AI DJ API Server...")


# Create FastAPI app
app = FastAPI(
    title="AI DJ - Mood-Adaptive Music Streaming",
    description="Real-time mood inference and music recommendations powered by AI",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic models
class BiometricInput(BaseModel):
    heart_rate: int
    hrv_ms: float = 50.0
    activity: str = "unknown"


class ActivityInput(BaseModel):
    activity: str


class LocationInput(BaseModel):
    location: str


# REST API Endpoints
@app.get("/")
async def root():
    return {
        "name": "AI DJ API",
        "version": "1.0.0",
        "status": "running",
        "simulation_mode": app_config.simulation_mode,
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.get("/mood")
async def get_current_mood():
    """Get the current inferred mood"""
    mood = mood_engine.get_current_mood()
    if mood:
        return mood.to_dict()
    return {"message": "No mood data yet", "status": "waiting"}


@app.get("/playlist")
async def get_current_playlist():
    """Get the current playlist"""
    return {
        "playlist": music_recommender.get_current_playlist(),
        "mood": mood_engine.get_current_mood().to_dict() if mood_engine.get_current_mood() else None,
    }


@app.post("/biometric")
async def submit_biometric(data: BiometricInput):
    """Submit biometric data (for external integrations)"""
    signal = {
        "metrics": {
            "heart_rate": data.heart_rate,
            "hrv_ms": data.hrv_ms,
        },
        "activity_detected": data.activity,
    }
    mood_engine.add_biometric_signal(signal)
    
    # Trigger mood update
    mood = mood_engine.infer_mood_sync()
    playlist = music_recommender.update_playlist(mood)
    
    # Broadcast update
    await manager.broadcast({
        "type": "biometric_update",
        "biometrics": signal,
        "mood": mood.to_dict(),
        "playlist": playlist,
    })
    
    return {"status": "received", "mood": mood.to_dict()}


@app.post("/activity")
async def set_activity(data: ActivityInput):
    """Manually set activity (for demo control)"""
    # Update biometric producer activity
    signal = {
        "metrics": {"heart_rate": 72, "hrv_ms": 50},
        "activity_detected": data.activity,
    }
    
    # Adjust heart rate based on activity
    if data.activity == "workout":
        signal["metrics"]["heart_rate"] = 140
        signal["metrics"]["hrv_ms"] = 30
    elif data.activity == "resting":
        signal["metrics"]["heart_rate"] = 65
        signal["metrics"]["hrv_ms"] = 70
    elif data.activity == "stressed":
        signal["metrics"]["heart_rate"] = 95
        signal["metrics"]["hrv_ms"] = 25
    
    mood_engine.add_biometric_signal(signal)
    mood = mood_engine.infer_mood_sync()
    playlist = music_recommender.update_playlist(mood)
    
    await manager.broadcast({
        "type": "activity_change",
        "activity": data.activity,
        "mood": mood.to_dict(),
        "playlist": playlist,
    })
    
    return {"status": "activity_set", "activity": data.activity, "mood": mood.to_dict()}


@app.post("/location")
async def set_location(data: LocationInput):
    """Manually set location (for demo control)"""
    signal = {
        "location": {"name": data.location},
        "time_context": {"time_of_day": "afternoon"},
    }
    mood_engine.add_location_signal(signal)
    
    mood = mood_engine.infer_mood_sync()
    playlist = music_recommender.update_playlist(mood)
    
    await manager.broadcast({
        "type": "location_change",
        "location": data.location,
        "mood": mood.to_dict(),
        "playlist": playlist,
    })
    
    return {"status": "location_set", "location": data.location}


# WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    
    # Send initial state
    mood = mood_engine.get_current_mood()
    if mood:
        await websocket.send_json({
            "type": "initial",
            "mood": mood.to_dict(),
            "playlist": music_recommender.get_current_playlist(),
        })
    
    try:
        while True:
            # Receive messages from client (e.g., control commands)
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "set_activity":
                activity = message.get("activity", "resting")
                signal = {
                    "metrics": {"heart_rate": 72, "hrv_ms": 50},
                    "activity_detected": activity,
                }
                if activity == "workout":
                    signal["metrics"]["heart_rate"] = 140
                    signal["metrics"]["hrv_ms"] = 30
                elif activity == "stressed":
                    signal["metrics"]["heart_rate"] = 95
                    signal["metrics"]["hrv_ms"] = 25
                
                mood_engine.add_biometric_signal(signal)
                
            elif message.get("type") == "set_heart_rate":
                hr = message.get("heart_rate", 72)
                mood_engine.add_biometric_signal({
                    "metrics": {"heart_rate": hr, "hrv_ms": 50},
                    "activity_detected": "manual",
                })
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=app_config.api_host,
        port=app_config.api_port,
        reload=app_config.debug,
    )

