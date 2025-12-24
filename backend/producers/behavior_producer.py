"""
Listening Behavior Producer
Captures user interactions: skips, volume changes, play/pause, etc.
"""
import json
import time
import random
from datetime import datetime
from typing import Optional
from confluent_kafka import Producer
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import kafka_config


# Sample track database for simulation
SAMPLE_TRACKS = [
    {"id": "1", "name": "Blinding Lights", "artist": "The Weeknd", "bpm": 171, "energy": 0.8, "valence": 0.5},
    {"id": "2", "name": "Levitating", "artist": "Dua Lipa", "bpm": 103, "energy": 0.8, "valence": 0.9},
    {"id": "3", "name": "Someone Like You", "artist": "Adele", "bpm": 68, "energy": 0.3, "valence": 0.2},
    {"id": "4", "name": "Uptown Funk", "artist": "Bruno Mars", "bpm": 115, "energy": 0.9, "valence": 0.9},
    {"id": "5", "name": "Stressed Out", "artist": "Twenty One Pilots", "bpm": 85, "energy": 0.6, "valence": 0.4},
    {"id": "6", "name": "Shape of You", "artist": "Ed Sheeran", "bpm": 96, "energy": 0.7, "valence": 0.8},
    {"id": "7", "name": "Bohemian Rhapsody", "artist": "Queen", "bpm": 72, "energy": 0.5, "valence": 0.4},
    {"id": "8", "name": "Lose Yourself", "artist": "Eminem", "bpm": 171, "energy": 0.9, "valence": 0.4},
    {"id": "9", "name": "Chill Vibes", "artist": "Lo-Fi Beats", "bpm": 75, "energy": 0.3, "valence": 0.6},
    {"id": "10", "name": "Thunder", "artist": "Imagine Dragons", "bpm": 168, "energy": 0.8, "valence": 0.6},
]


class BehaviorProducer:
    """Produces user listening behavior events to Kafka"""
    
    def __init__(self, user_id: str = "demo_user"):
        self.user_id = user_id
        self.producer = Producer(kafka_config.get_producer_config())
        self.topic = kafka_config.behavior_topic
        
        # Simulation state
        self.current_track_index = 0
        self.current_volume = 70
        self.is_playing = True
        self.track_start_time = time.time()
        self.mood_preference = "neutral"  # affects skip probability
        
    def delivery_report(self, err, msg):
        if err is not None:
            print(f"❌ Delivery failed: {err}")
        else:
            print(f"✅ Behavior event delivered to {msg.topic()}")
    
    def get_current_track(self) -> dict:
        return SAMPLE_TRACKS[self.current_track_index % len(SAMPLE_TRACKS)]
    
    def simulate_behavior(self) -> Optional[dict]:
        """
        Simulate user behavior events based on current mood preference
        Returns an event or None if no action taken
        """
        events = []
        current_track = self.get_current_track()
        
        # Calculate skip probability based on mood/track mismatch
        skip_probability = 0.05  # base probability
        
        if self.mood_preference == "energetic" and current_track["energy"] < 0.5:
            skip_probability = 0.4  # More likely to skip low energy tracks
        elif self.mood_preference == "calm" and current_track["energy"] > 0.7:
            skip_probability = 0.35  # More likely to skip high energy tracks
        elif self.mood_preference == "sad" and current_track["valence"] > 0.7:
            skip_probability = 0.3  # Skip happy songs when sad
        
        # Skip event
        if random.random() < skip_probability:
            events.append({
                "event_type": "skip",
                "track_id": current_track["id"],
                "track_name": current_track["name"],
                "seconds_played": round(time.time() - self.track_start_time, 1),
                "reason": "mood_mismatch" if skip_probability > 0.1 else "user_choice",
            })
            self.current_track_index += 1
            self.track_start_time = time.time()
        
        # Volume change event
        if random.random() < 0.1:
            if self.mood_preference == "energetic":
                volume_change = random.randint(5, 15)
            elif self.mood_preference == "calm":
                volume_change = random.randint(-15, -5)
            else:
                volume_change = random.randint(-10, 10)
            
            new_volume = max(0, min(100, self.current_volume + volume_change))
            
            if new_volume != self.current_volume:
                events.append({
                    "event_type": "volume_change",
                    "previous_volume": self.current_volume,
                    "new_volume": new_volume,
                    "change": new_volume - self.current_volume,
                })
                self.current_volume = new_volume
        
        # Pause/Play event
        if random.random() < 0.03:
            self.is_playing = not self.is_playing
            events.append({
                "event_type": "pause" if not self.is_playing else "play",
                "track_id": current_track["id"],
            })
        
        # Replay event (high engagement)
        if random.random() < 0.02:
            events.append({
                "event_type": "replay",
                "track_id": current_track["id"],
                "track_name": current_track["name"],
            })
        
        # Thumbs up/down
        if random.random() < 0.05:
            liked = random.random() < 0.7  # More likely to like
            events.append({
                "event_type": "thumbs_up" if liked else "thumbs_down",
                "track_id": current_track["id"],
                "track_name": current_track["name"],
            })
        
        return events if events else None
    
    def set_mood_preference(self, mood: str):
        """Set the current mood preference (affects behavior simulation)"""
        valid_moods = ["energetic", "calm", "sad", "happy", "neutral", "focused"]
        if mood in valid_moods:
            print(f"🎭 Mood preference set to: {mood}")
            self.mood_preference = mood
    
    def produce_event(self, event: dict):
        """Produce a behavior event to Kafka"""
        message = {
            "user_id": self.user_id,
            "timestamp": datetime.utcnow().isoformat(),
            "session_id": f"session_{self.user_id}_{int(time.time()//3600)}",
            "current_track": self.get_current_track(),
            "event": event,
            "context": {
                "current_volume": self.current_volume,
                "is_playing": self.is_playing,
                "mood_preference": self.mood_preference,
            }
        }
        
        self.producer.produce(
            self.topic,
            key=self.user_id.encode("utf-8"),
            value=json.dumps(message).encode("utf-8"),
            callback=self.delivery_report,
        )
        self.producer.poll(0)
        
        return message
    
    def produce_playback_state(self):
        """Produce current playback state (heartbeat)"""
        current_track = self.get_current_track()
        
        message = {
            "user_id": self.user_id,
            "timestamp": datetime.utcnow().isoformat(),
            "event": {
                "event_type": "playback_state",
                "track_id": current_track["id"],
                "track_name": current_track["name"],
                "artist": current_track["artist"],
                "position_seconds": round(time.time() - self.track_start_time, 1),
                "is_playing": self.is_playing,
                "volume": self.current_volume,
                "track_bpm": current_track["bpm"],
                "track_energy": current_track["energy"],
                "track_valence": current_track["valence"],
            }
        }
        
        self.producer.produce(
            self.topic,
            key=self.user_id.encode("utf-8"),
            value=json.dumps(message).encode("utf-8"),
            callback=self.delivery_report,
        )
        self.producer.poll(0)
        
        return message
    
    def run_simulation(self, interval_seconds: float = 2.0):
        """Run continuous simulation"""
        print(f"🎧 Starting behavior producer for user: {self.user_id}")
        print(f"📡 Publishing to topic: {self.topic}")
        print("-" * 50)
        
        playback_counter = 0
        
        try:
            while True:
                # Always send playback state
                playback_counter += 1
                if playback_counter % 3 == 0:  # Every 3rd iteration
                    state = self.produce_playback_state()
                    track = state["event"]["track_name"]
                    print(f"🎵 Playing: {track} | Vol: {self.current_volume}% | Mood: {self.mood_preference}")
                
                # Simulate random behavior events
                events = self.simulate_behavior()
                if events:
                    for event in events:
                        self.produce_event(event)
                        event_type = event["event_type"]
                        print(f"  ⚡ Event: {event_type}")
                
                # Randomly change mood preference for demo
                if random.random() < 0.02:
                    moods = ["energetic", "calm", "sad", "happy", "neutral", "focused"]
                    self.set_mood_preference(random.choice(moods))
                
                time.sleep(interval_seconds)
                
        except KeyboardInterrupt:
            print("\n👋 Shutting down behavior producer...")
        finally:
            self.producer.flush()


if __name__ == "__main__":
    producer = BehaviorProducer(user_id="demo_user_001")
    producer.run_simulation(interval_seconds=2.0)

