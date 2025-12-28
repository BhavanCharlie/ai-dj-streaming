"""
Biometric Signal Producer
Simulates or receives real wearable device data (heart rate, HRV, etc.)
"""
import json
import time
import random
import math
from datetime import datetime
from typing import Optional
from confluent_kafka import Producer
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import kafka_config


class BiometricProducer:
    """Produces biometric signals to Kafka topic"""
    
    def __init__(self, user_id: str = "demo_user"):
        self.user_id = user_id
        self.producer = Producer(kafka_config.get_producer_config())
        self.topic = kafka_config.biometric_topic
        
        # Simulation state
        self.base_heart_rate = 72
        self.current_activity = "resting"
        self.time_in_activity = 0
        
    def delivery_report(self, err, msg):
        """Callback for message delivery reports"""
        if err is not None:
            print(f"❌ Message delivery failed: {err}")
        else:
            print(f"✅ Biometric signal delivered to {msg.topic()} [{msg.partition()}]")
    
    def simulate_heart_rate(self) -> dict:
        """
        Simulate realistic heart rate based on activity
        Returns heart rate and HRV (heart rate variability)
        """
        activity_hr_ranges = {
            "resting": (60, 75),
            "walking": (85, 100),
            "workout": (120, 160),
            "stressed": (85, 110),
            "sleeping": (50, 65),
            "relaxed": (55, 70),
            "focused": (70, 85),
        }
        
        min_hr, max_hr = activity_hr_ranges.get(self.current_activity, (70, 80))
        
        # Add natural variation with sine wave pattern
        time_factor = math.sin(time.time() / 10) * 5
        random_factor = random.gauss(0, 3)
        
        heart_rate = self.base_heart_rate + time_factor + random_factor
        heart_rate = max(min_hr, min(max_hr, heart_rate))
        
        # HRV inversely correlates with stress (lower HRV = more stress)
        if self.current_activity in ["stressed", "workout"]:
            hrv = random.uniform(20, 40)
        else:
            hrv = random.uniform(50, 100)
        
        return {
            "heart_rate": round(heart_rate),
            "hrv_ms": round(hrv, 1),
            "resting_heart_rate": 65,
        }
    
    def simulate_activity_transition(self):
        """Randomly transition between activities for demo"""
        self.time_in_activity += 1
        
        # Transition after some time with probability
        if self.time_in_activity > 30 and random.random() < 0.1:
            activities = ["resting", "walking", "workout", "stressed", "relaxed"]
            new_activity = random.choice(activities)
            
            if new_activity != self.current_activity:
                print(f"🔄 Activity transition: {self.current_activity} → {new_activity}")
                self.current_activity = new_activity
                self.time_in_activity = 0
                
                # Adjust base heart rate for new activity
                if new_activity == "workout":
                    self.base_heart_rate = random.randint(130, 150)
                elif new_activity == "resting":
                    self.base_heart_rate = random.randint(65, 75)
                elif new_activity == "stressed":
                    self.base_heart_rate = random.randint(90, 100)
                else:
                    self.base_heart_rate = random.randint(70, 85)
    
    def set_activity(self, activity: str):
        """Manually set activity (for demo control)"""
        valid_activities = ["resting", "walking", "workout", "stressed", "sleeping", "relaxed", "focused"]
        if activity in valid_activities:
            print(f"🎯 Activity set to: {activity}")
            self.current_activity = activity
            self.time_in_activity = 0
            
            # Set base heart rate to middle of each activity's range
            if activity == "workout":
                self.base_heart_rate = random.randint(130, 150)
            elif activity in ["resting", "sleeping"]:
                self.base_heart_rate = random.randint(60, 70)
            elif activity == "relaxed":
                self.base_heart_rate = random.randint(58, 68)
            elif activity == "walking":
                self.base_heart_rate = random.randint(88, 98)
            elif activity == "stressed":
                self.base_heart_rate = random.randint(90, 105)
            elif activity == "focused":
                self.base_heart_rate = random.randint(72, 82)
            else:
                self.base_heart_rate = random.randint(70, 80)
    
    def produce_signal(self, biometric_data: Optional[dict] = None):
        """Produce a biometric signal to Kafka"""
        if biometric_data is None:
            biometric_data = self.simulate_heart_rate()
        
        message = {
            "user_id": self.user_id,
            "timestamp": datetime.utcnow().isoformat(),
            "device_type": "smartwatch",
            "activity_detected": self.current_activity,
            "metrics": biometric_data,
        }
        
        self.producer.produce(
            self.topic,
            key=self.user_id.encode("utf-8"),
            value=json.dumps(message).encode("utf-8"),
            callback=self.delivery_report,
        )
        self.producer.poll(0)
        
        return message
    
    def run_simulation(self, interval_seconds: float = 1.0):
        """Run continuous simulation"""
        print(f"🫀 Starting biometric producer for user: {self.user_id}")
        print(f"📡 Publishing to topic: {self.topic}")
        print(f"⏱️  Interval: {interval_seconds}s")
        print("-" * 50)
        
        try:
            while True:
                self.simulate_activity_transition()
                signal = self.produce_signal()
                
                hr = signal["metrics"]["heart_rate"]
                hrv = signal["metrics"]["hrv_ms"]
                activity = signal["activity_detected"]
                
                print(f"💓 HR: {hr} bpm | HRV: {hrv}ms | Activity: {activity}")
                
                time.sleep(interval_seconds)
                
        except KeyboardInterrupt:
            print("\n👋 Shutting down biometric producer...")
        finally:
            self.producer.flush()


if __name__ == "__main__":
    producer = BiometricProducer(user_id="demo_user_001")
    producer.run_simulation(interval_seconds=1.0)

