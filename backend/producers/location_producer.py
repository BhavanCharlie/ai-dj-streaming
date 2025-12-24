"""
Location & Context Producer
Captures location changes, time of day, and environmental context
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


# Location profiles with associated characteristics
LOCATIONS = {
    "home": {
        "type": "residential",
        "typical_activities": ["relaxing", "working", "sleeping"],
        "noise_level": "quiet",
        "movement_level": "low",
    },
    "gym": {
        "type": "fitness",
        "typical_activities": ["cardio", "weights", "stretching"],
        "noise_level": "loud",
        "movement_level": "high",
    },
    "office": {
        "type": "workplace",
        "typical_activities": ["working", "meeting", "focus"],
        "noise_level": "moderate",
        "movement_level": "low",
    },
    "commute_car": {
        "type": "transit",
        "typical_activities": ["driving"],
        "noise_level": "moderate",
        "movement_level": "stationary",
    },
    "commute_train": {
        "type": "transit",
        "typical_activities": ["commuting"],
        "noise_level": "moderate",
        "movement_level": "stationary",
    },
    "cafe": {
        "type": "social",
        "typical_activities": ["socializing", "working"],
        "noise_level": "moderate",
        "movement_level": "low",
    },
    "outdoor_run": {
        "type": "outdoor",
        "typical_activities": ["running", "jogging"],
        "noise_level": "variable",
        "movement_level": "high",
    },
    "park": {
        "type": "outdoor",
        "typical_activities": ["walking", "relaxing"],
        "noise_level": "quiet",
        "movement_level": "moderate",
    },
}


class LocationProducer:
    """Produces location and context signals to Kafka"""
    
    def __init__(self, user_id: str = "demo_user"):
        self.user_id = user_id
        self.producer = Producer(kafka_config.get_producer_config())
        self.topic = kafka_config.location_topic
        
        # Simulation state
        self.current_location = "home"
        self.time_at_location = 0
        self.step_count = 0
        self.weather = "clear"
        
    def delivery_report(self, err, msg):
        if err is not None:
            print(f"❌ Delivery failed: {err}")
        else:
            print(f"✅ Location event delivered to {msg.topic()}")
    
    def get_time_of_day(self) -> str:
        """Get current time period"""
        hour = datetime.now().hour
        if 5 <= hour < 9:
            return "early_morning"
        elif 9 <= hour < 12:
            return "morning"
        elif 12 <= hour < 14:
            return "lunch"
        elif 14 <= hour < 17:
            return "afternoon"
        elif 17 <= hour < 20:
            return "evening"
        elif 20 <= hour < 23:
            return "night"
        else:
            return "late_night"
    
    def get_day_type(self) -> str:
        """Get day type"""
        day = datetime.now().weekday()
        if day < 5:
            return "weekday"
        else:
            return "weekend"
    
    def simulate_location_transition(self):
        """Simulate realistic location transitions"""
        self.time_at_location += 1
        
        # Define transition probabilities based on current location and time
        time_of_day = self.get_time_of_day()
        
        transition_probs = {
            "home": {
                "morning": {"office": 0.3, "gym": 0.2, "home": 0.5},
                "afternoon": {"cafe": 0.1, "home": 0.8, "park": 0.1},
                "evening": {"gym": 0.2, "home": 0.7, "cafe": 0.1},
                "night": {"home": 0.95, "cafe": 0.05},
            },
            "office": {
                "morning": {"office": 0.9, "cafe": 0.1},
                "lunch": {"cafe": 0.3, "office": 0.7},
                "afternoon": {"office": 0.9, "cafe": 0.1},
                "evening": {"home": 0.4, "gym": 0.2, "commute_car": 0.3, "office": 0.1},
            },
            "gym": {
                "morning": {"office": 0.3, "home": 0.3, "gym": 0.4},
                "evening": {"home": 0.5, "gym": 0.4, "cafe": 0.1},
            },
        }
        
        # Only transition after some time
        if self.time_at_location < 20:
            return
        
        if random.random() < 0.15:  # 15% chance to transition
            current_probs = transition_probs.get(self.current_location, {}).get(
                time_of_day, 
                {"home": 0.5, self.current_location: 0.5}
            )
            
            locations = list(current_probs.keys())
            probabilities = list(current_probs.values())
            
            new_location = random.choices(locations, weights=probabilities, k=1)[0]
            
            if new_location != self.current_location:
                print(f"📍 Location change: {self.current_location} → {new_location}")
                self.current_location = new_location
                self.time_at_location = 0
    
    def set_location(self, location: str):
        """Manually set location (for demo control)"""
        if location in LOCATIONS:
            print(f"📍 Location set to: {location}")
            self.current_location = location
            self.time_at_location = 0
    
    def simulate_movement(self) -> dict:
        """Simulate movement metrics"""
        location_info = LOCATIONS.get(self.current_location, {})
        movement_level = location_info.get("movement_level", "low")
        
        if movement_level == "high":
            steps_per_minute = random.randint(100, 150)
            speed_mph = random.uniform(4.0, 8.0)
        elif movement_level == "moderate":
            steps_per_minute = random.randint(50, 100)
            speed_mph = random.uniform(2.0, 4.0)
        else:
            steps_per_minute = random.randint(0, 20)
            speed_mph = random.uniform(0, 1.0)
        
        self.step_count += steps_per_minute
        
        return {
            "steps_per_minute": steps_per_minute,
            "total_steps_today": self.step_count,
            "speed_mph": round(speed_mph, 1),
            "is_moving": speed_mph > 0.5,
        }
    
    def produce_context(self) -> dict:
        """Produce location context to Kafka"""
        location_info = LOCATIONS.get(self.current_location, {})
        movement = self.simulate_movement()
        
        message = {
            "user_id": self.user_id,
            "timestamp": datetime.utcnow().isoformat(),
            "location": {
                "name": self.current_location,
                "type": location_info.get("type", "unknown"),
                "typical_activities": location_info.get("typical_activities", []),
            },
            "environment": {
                "noise_level": location_info.get("noise_level", "unknown"),
                "weather": self.weather,
            },
            "time_context": {
                "time_of_day": self.get_time_of_day(),
                "day_type": self.get_day_type(),
                "local_hour": datetime.now().hour,
            },
            "movement": movement,
        }
        
        self.producer.produce(
            self.topic,
            key=self.user_id.encode("utf-8"),
            value=json.dumps(message).encode("utf-8"),
            callback=self.delivery_report,
        )
        self.producer.poll(0)
        
        return message
    
    def run_simulation(self, interval_seconds: float = 5.0):
        """Run continuous simulation"""
        print(f"📍 Starting location producer for user: {self.user_id}")
        print(f"📡 Publishing to topic: {self.topic}")
        print("-" * 50)
        
        try:
            while True:
                self.simulate_location_transition()
                context = self.produce_context()
                
                loc = context["location"]["name"]
                time_ctx = context["time_context"]["time_of_day"]
                steps = context["movement"]["steps_per_minute"]
                
                print(f"📍 {loc} | ⏰ {time_ctx} | 👟 {steps} steps/min")
                
                time.sleep(interval_seconds)
                
        except KeyboardInterrupt:
            print("\n👋 Shutting down location producer...")
        finally:
            self.producer.flush()


if __name__ == "__main__":
    producer = LocationProducer(user_id="demo_user_001")
    producer.run_simulation(interval_seconds=5.0)

