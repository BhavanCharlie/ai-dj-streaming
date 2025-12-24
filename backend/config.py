"""
Configuration settings for AI DJ Streaming Application
"""
import os
from pathlib import Path
from dataclasses import dataclass
from dotenv import load_dotenv

# Try multiple locations for .env file
project_root = Path(__file__).parent.parent
env_locations = [
    project_root / ".env",
    project_root / ".env.example",
    Path.cwd() / ".env",
    Path.cwd().parent / ".env",
    Path.cwd().parent / ".env.example",
]

for env_path in env_locations:
    if env_path.exists():
        load_dotenv(env_path)
        print(f"📁 Loaded config from: {env_path}")
        break
else:
    load_dotenv()  # Try default location


@dataclass
class KafkaConfig:
    bootstrap_servers: str = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
    api_key: str = os.getenv("KAFKA_API_KEY", "")
    api_secret: str = os.getenv("KAFKA_API_SECRET", "")
    
    # Topic names
    biometric_topic: str = "biometric-signals"
    location_topic: str = "location-context"
    behavior_topic: str = "behavior-signals"
    mood_topic: str = "mood-events"
    recommendation_topic: str = "music-recommendations"
    
    def get_producer_config(self) -> dict:
        config = {
            "bootstrap.servers": self.bootstrap_servers,
        }
        if self.api_key and self.api_secret:
            config.update({
                "security.protocol": "SASL_SSL",
                "sasl.mechanisms": "PLAIN",
                "sasl.username": self.api_key,
                "sasl.password": self.api_secret,
            })
        return config
    
    def get_consumer_config(self, group_id: str) -> dict:
        config = self.get_producer_config()
        config.update({
            "group.id": group_id,
            "auto.offset.reset": "latest",
        })
        return config


@dataclass
class GoogleCloudConfig:
    project_id: str = os.getenv("GOOGLE_CLOUD_PROJECT", "")
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    location: str = "us-central1"


@dataclass  
class SpotifyConfig:
    client_id: str = os.getenv("SPOTIFY_CLIENT_ID", "")
    client_secret: str = os.getenv("SPOTIFY_CLIENT_SECRET", "")


@dataclass
class AppConfig:
    debug: bool = os.getenv("DEBUG", "true").lower() == "true"
    simulation_mode: bool = os.getenv("SIMULATION_MODE", "true").lower() == "true"
    api_host: str = "0.0.0.0"
    api_port: int = 8000


# Global config instances
kafka_config = KafkaConfig()
google_config = GoogleCloudConfig()
spotify_config = SpotifyConfig()
app_config = AppConfig()

