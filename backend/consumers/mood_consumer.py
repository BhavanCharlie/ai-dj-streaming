"""
Mood Consumer
Consumes signals from all topics, runs mood inference, and produces recommendations
"""
import json
import asyncio
from datetime import datetime
from confluent_kafka import Consumer, Producer, KafkaError
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import kafka_config
from services.mood_engine import mood_engine
from services.music_recommender import music_recommender


class MoodConsumer:
    """
    Consumes user signals and produces mood-based recommendations
    """
    
    def __init__(self, user_id: str = "demo_user"):
        self.user_id = user_id
        
        # Consumer for multiple topics
        self.consumer = Consumer(kafka_config.get_consumer_config("mood-processor-group"))
        
        # Producer for recommendations
        self.producer = Producer(kafka_config.get_producer_config())
        
        # Topics to subscribe
        self.topics = [
            kafka_config.biometric_topic,
            kafka_config.behavior_topic,
            kafka_config.location_topic,
        ]
        
        # Processing state
        self.last_mood_update = None
        self.mood_update_interval = 3  # seconds between mood updates
        
    def delivery_report(self, err, msg):
        if err is not None:
            print(f"❌ Recommendation delivery failed: {err}")
        else:
            print(f"✅ Recommendation delivered to {msg.topic()}")
    
    def process_message(self, msg):
        """Process incoming message and update mood engine"""
        topic = msg.topic()
        value = json.loads(msg.value().decode("utf-8"))
        
        if topic == kafka_config.biometric_topic:
            mood_engine.add_biometric_signal(value)
            hr = value.get("metrics", {}).get("heart_rate", "?")
            print(f"💓 Biometric: HR={hr}")
            
        elif topic == kafka_config.behavior_topic:
            mood_engine.add_behavior_signal(value)
            event_type = value.get("event", {}).get("event_type", "?")
            print(f"🎧 Behavior: {event_type}")
            
        elif topic == kafka_config.location_topic:
            mood_engine.add_location_signal(value)
            loc = value.get("location", {}).get("name", "?")
            print(f"📍 Location: {loc}")
    
    def should_update_mood(self) -> bool:
        """Check if we should run mood inference"""
        if self.last_mood_update is None:
            return True
        
        elapsed = (datetime.utcnow() - self.last_mood_update).total_seconds()
        return elapsed >= self.mood_update_interval
    
    def update_mood_and_recommend(self):
        """Run mood inference and produce recommendations"""
        # Infer mood (synchronous version)
        mood = mood_engine.infer_mood_sync()
        self.last_mood_update = datetime.utcnow()
        
        print(f"\n🎭 Mood Update:")
        print(f"   Primary: {mood.primary_mood}")
        print(f"   Energy: {mood.energy_level:.2f}")
        print(f"   Valence: {mood.valence:.2f}")
        print(f"   BPM Range: {mood.recommended_bpm_range}")
        print(f"   Reasoning: {mood.reasoning}")
        
        # Get recommendations
        playlist_update = music_recommender.update_playlist(mood)
        
        if playlist_update["now_playing"]:
            print(f"\n🎵 Now Playing: {playlist_update['now_playing']['name']} by {playlist_update['now_playing']['artist']}")
            print(f"   BPM: {playlist_update['now_playing']['bpm']} | Energy: {playlist_update['now_playing']['energy']:.2f}")
        
        # Produce recommendation to Kafka
        message = {
            "user_id": self.user_id,
            "timestamp": datetime.utcnow().isoformat(),
            "mood": mood.to_dict(),
            "playlist_update": playlist_update,
        }
        
        self.producer.produce(
            kafka_config.recommendation_topic,
            key=self.user_id.encode("utf-8"),
            value=json.dumps(message).encode("utf-8"),
            callback=self.delivery_report,
        )
        self.producer.poll(0)
        
        print("-" * 50)
    
    def run(self):
        """Run the consumer loop"""
        print(f"🎭 Starting Mood Consumer for user: {self.user_id}")
        print(f"📡 Subscribing to topics: {self.topics}")
        print("-" * 50)
        
        self.consumer.subscribe(self.topics)
        
        try:
            while True:
                msg = self.consumer.poll(1.0)  # 1 second timeout
                
                if msg is None:
                    # No message, check if we should update mood anyway
                    if self.should_update_mood():
                        self.update_mood_and_recommend()
                    continue
                
                if msg.error():
                    if msg.error().code() == KafkaError._PARTITION_EOF:
                        continue
                    else:
                        print(f"❌ Consumer error: {msg.error()}")
                        continue
                
                # Process the message
                self.process_message(msg)
                
                # Check if we should update mood
                if self.should_update_mood():
                    self.update_mood_and_recommend()
                    
        except KeyboardInterrupt:
            print("\n👋 Shutting down mood consumer...")
        finally:
            self.consumer.close()
            self.producer.flush()


if __name__ == "__main__":
    consumer = MoodConsumer(user_id="demo_user_001")
    consumer.run()

