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


# Shared state for user-controlled settings
class UserState:
    def __init__(self):
        self.activity = "resting"
        self.location = "home"
        self.heart_rate_override = None
        self.mood_override = None  # User-selected mood
        self.mood_override_until = None  # Timestamp when override expires
    
    def set_mood_override(self, mood: str, duration_seconds: int = 60):
        """Set a mood override that lasts for the specified duration"""
        import time
        self.mood_override = mood
        self.mood_override_until = time.time() + duration_seconds
        print(f"🎭 Mood override set to: {mood} for {duration_seconds}s")
    
    def get_mood_override(self):
        """Get the current mood override, or None if expired"""
        import time
        if self.mood_override and self.mood_override_until:
            if time.time() < self.mood_override_until:
                return self.mood_override
            else:
                # Override expired
                self.mood_override = None
                self.mood_override_until = None
        return None
    
    def clear_mood_override(self):
        """Clear the mood override"""
        self.mood_override = None
        self.mood_override_until = None

user_state = UserState()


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
    
    # Track last mood to detect changes
    last_primary_mood = None
    playlist_initialized = False
    
    while True:
        try:
            # Use shared user state for activity (user-controlled)
            biometric.current_activity = user_state.activity
            
            # Adjust biometric baseline based on user-selected activity
            # Values are in the middle of each activity's realistic HR range
            activity_hr = {
                "resting": 68,      # 60-75 bpm range
                "relaxed": 62,      # 55-70 bpm range  
                "walking": 92,      # 85-100 bpm range (middle = ~92)
                "workout": 140,     # 120-160 bpm range
                "focused": 78,      # 70-85 bpm range
                "stressed": 100,    # 85-110 bpm range
            }
            biometric.base_heart_rate = activity_hr.get(user_state.activity, 72)
            
            # Also update the activity detection
            biometric.set_activity(user_state.activity)
            
            # Generate signals
            bio_signal = {
                "metrics": biometric.simulate_heart_rate(),
                "activity_detected": user_state.activity,
            }
            mood_engine.add_biometric_signal(bio_signal)
            
            # Behavior
            behavior_events = behavior.simulate_behavior()
            if behavior_events:
                for event in behavior_events:
                    mood_engine.add_behavior_signal({"event": event})
            
            # Location (use shared user state)
            if datetime.utcnow().second % 5 == 0:
                loc_signal = {
                    "location": {"name": user_state.location},
                    "time_context": {"time_of_day": location.get_time_of_day()},
                }
                mood_engine.add_location_signal(loc_signal)
            
            # Check if user has an active mood override
            mood_override = user_state.get_mood_override()
            
            if mood_override:
                # Use the user's selected mood instead of inferring
                mood = mood_engine.get_current_mood()
                if not mood or mood.primary_mood != mood_override:
                    # Get the overridden mood from the engine (it was set via /mood endpoint)
                    mood = mood_engine.get_current_mood()
            else:
                # Infer mood from biometrics as usual
                mood = mood_engine.infer_mood_sync()
            
            # Only update playlist if mood changed significantly OR first time
            mood_changed = last_primary_mood != mood.primary_mood
            if mood_changed or not playlist_initialized:
                playlist = music_recommender.update_playlist(mood)
                last_primary_mood = mood.primary_mood
                playlist_initialized = True
            else:
                # Just get current state without regenerating
                playlist = {
                    "action": "stable",
                    "mood": mood.to_dict(),
                    "playlist": music_recommender.get_current_playlist(),
                    "now_playing": music_recommender.get_current_track(),
                    "is_playing": music_recommender.is_playing,
                }
            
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
                "is_playing": music_recommender.is_playing,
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


class MoodInput(BaseModel):
    mood: str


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
    # Update shared user state
    user_state.activity = data.activity
    
    # Activity-specific heart rate and HRV
    activity_settings = {
        "resting": (65, 70),
        "relaxed": (60, 80),
        "walking": (85, 55),
        "workout": (140, 30),
        "focused": (72, 60),
        "stressed": (95, 25),
    }
    hr, hrv = activity_settings.get(data.activity, (72, 50))
    
    signal = {
        "metrics": {"heart_rate": hr, "hrv_ms": hrv},
        "activity_detected": data.activity,
    }
    
    mood_engine.add_biometric_signal(signal)
    mood = mood_engine.infer_mood_sync()
    playlist = music_recommender.update_playlist(mood)
    
    await manager.broadcast({
        "type": "activity_change",
        "activity": data.activity,
        "biometrics": {"heart_rate": hr, "hrv": hrv, "activity": data.activity},
        "mood": mood.to_dict(),
        "playlist": playlist,
        "current_track": playlist.get("now_playing"),
        "is_playing": music_recommender.is_playing,
    })
    
    return {"status": "activity_set", "activity": data.activity, "mood": mood.to_dict()}


@app.post("/location")
async def set_location(data: LocationInput):
    """Manually set location (for demo control)"""
    # Update shared user state
    user_state.location = data.location
    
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
        "current_track": playlist.get("now_playing"),
        "is_playing": music_recommender.is_playing,
    })
    
    return {"status": "location_set", "location": data.location, "mood": mood.to_dict()}


@app.post("/mood")
async def set_mood(data: MoodInput):
    """Manually override the current mood"""
    # Map mood names to energy/valence levels for playlist generation
    mood_settings = {
        "energetic": {"energy": 0.9, "valence": 0.8, "arousal": 0.9, "bpm_range": (120, 150)},
        "happy": {"energy": 0.75, "valence": 0.9, "arousal": 0.7, "bpm_range": (100, 130)},
        "calm": {"energy": 0.3, "valence": 0.6, "arousal": 0.3, "bpm_range": (60, 90)},
        "focused": {"energy": 0.5, "valence": 0.5, "arousal": 0.6, "bpm_range": (80, 110)},
        "romantic": {"energy": 0.4, "valence": 0.7, "arousal": 0.5, "bpm_range": (70, 100)},
        "nostalgic": {"energy": 0.4, "valence": 0.6, "arousal": 0.4, "bpm_range": (70, 100)},
        "relaxed": {"energy": 0.25, "valence": 0.7, "arousal": 0.2, "bpm_range": (60, 80)},
        "stressed": {"energy": 0.7, "valence": 0.3, "arousal": 0.8, "bpm_range": (90, 120)},
    }
    
    settings = mood_settings.get(data.mood, mood_settings["calm"])
    
    # Create a mood state object
    mood = MoodState(
        primary_mood=data.mood,
        energy_level=settings["energy"],
        valence=settings["valence"],
        arousal=settings["arousal"],
        confidence=1.0,  # User explicitly selected
        reasoning=f"User selected {data.mood} mood",
        recommended_bpm_range=settings["bpm_range"],
    )
    
    # Set the mood override in user state (lasts 2 minutes)
    user_state.set_mood_override(data.mood, duration_seconds=120)
    
    # Update the mood engine's current mood
    mood_engine.set_current_mood(mood)
    
    # Generate new playlist for this mood
    playlist = music_recommender.update_playlist(mood)
    
    await manager.broadcast({
        "type": "mood_override",
        "mood": mood.to_dict(),
        "playlist": playlist,
        "current_track": playlist.get("now_playing"),
        "is_playing": music_recommender.is_playing,
    })
    
    return {"status": "mood_set", "mood": mood.to_dict()}


# === Playback Control Endpoints ===

@app.post("/playback/play")
async def play():
    """Resume playback"""
    is_playing = music_recommender.toggle_play() if not music_recommender.is_playing else True
    music_recommender.is_playing = True
    
    await manager.broadcast({
        "type": "playback_state",
        "is_playing": True,
        "current_track": music_recommender.get_current_track(),
    })
    
    return {"status": "playing", "is_playing": True}


@app.post("/playback/pause")
async def pause():
    """Pause playback"""
    music_recommender.is_playing = False
    
    await manager.broadcast({
        "type": "playback_state",
        "is_playing": False,
        "current_track": music_recommender.get_current_track(),
    })
    
    return {"status": "paused", "is_playing": False}


@app.post("/playback/next")
async def next_track():
    """Skip to next track"""
    track = music_recommender.next_track()
    
    await manager.broadcast({
        "type": "track_change",
        "current_track": track,
        "playlist": music_recommender.get_current_playlist(),
        "is_playing": music_recommender.is_playing,
    })
    
    return {"status": "next", "current_track": track}


@app.post("/playback/previous")
async def previous_track():
    """Go to previous track"""
    track = music_recommender.previous_track()
    
    await manager.broadcast({
        "type": "track_change",
        "current_track": track,
        "playlist": music_recommender.get_current_playlist(),
        "is_playing": music_recommender.is_playing,
    })
    
    return {"status": "previous", "current_track": track}


@app.get("/playback/state")
async def get_playback_state():
    """Get current playback state"""
    return music_recommender.get_playback_state()


class TrackFeedback(BaseModel):
    track_id: str
    action: str  # "like" or "dislike"


@app.post("/track/feedback")
async def track_feedback(data: TrackFeedback):
    """Submit feedback on a track (like/dislike)"""
    if data.action == "like":
        result = music_recommender.like_track(data.track_id)
        action_taken = "liked"
    elif data.action == "dislike":
        result = music_recommender.dislike_track(data.track_id)
        action_taken = "disliked"
        # Auto-skip disliked track if currently playing
        current = music_recommender.get_current_track()
        if current and current["id"] == data.track_id:
            music_recommender.next_track()
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use 'like' or 'dislike'")
    
    await manager.broadcast({
        "type": "feedback",
        "track_id": data.track_id,
        "action": action_taken,
        "current_track": music_recommender.get_current_track(),
        "playlist": music_recommender.get_current_playlist(),
    })
    
    return {"status": action_taken, "track_id": data.track_id}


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
        "api.main:app",
        host=app_config.api_host,
        port=app_config.api_port,
        reload=app_config.debug,
    )

