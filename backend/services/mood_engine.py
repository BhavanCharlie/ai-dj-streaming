"""
Mood Inference Engine
Uses Google Cloud AI (Gemini) to infer user mood from multi-signal data
"""
import json
import os
from typing import Optional
from dataclasses import dataclass
from datetime import datetime
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import google_config


@dataclass
class MoodState:
    """Represents the current mood state"""
    primary_mood: str  # energetic, calm, sad, happy, focused, stressed
    energy_level: float  # 0.0 to 1.0
    valence: float  # 0.0 (negative) to 1.0 (positive)
    arousal: float  # 0.0 (calm) to 1.0 (excited)
    confidence: float  # 0.0 to 1.0
    reasoning: str  # Explanation for the mood inference
    recommended_bpm_range: tuple  # (min_bpm, max_bpm)
    
    def to_dict(self) -> dict:
        return {
            "primary_mood": self.primary_mood,
            "energy_level": self.energy_level,
            "valence": self.valence,
            "arousal": self.arousal,
            "confidence": self.confidence,
            "reasoning": self.reasoning,
            "recommended_bpm_range": list(self.recommended_bpm_range),
        }


class MoodEngine:
    """
    AI-powered mood inference engine using Google Cloud Gemini
    Fuses multiple signals to determine user's current emotional state
    """
    
    def __init__(self):
        self.gemini_available = False
        self._setup_gemini()
        
        # Signal buffers for windowed analysis
        self.biometric_buffer = []
        self.behavior_buffer = []
        self.location_buffer = []
        self.buffer_max_size = 30  # Last 30 signals
        
        # Current state cache
        self.last_mood: Optional[MoodState] = None
        self.last_update = None
    
    def _setup_gemini(self):
        """Initialize Gemini API"""
        try:
            import google.generativeai as genai
            
            if google_config.gemini_api_key:
                genai.configure(api_key=google_config.gemini_api_key)
                self.model = genai.GenerativeModel('gemini-pro')
                self.gemini_available = True
                print("✅ Gemini API initialized")
            else:
                print("⚠️ No Gemini API key, using rule-based fallback")
        except Exception as e:
            print(f"⚠️ Gemini setup failed: {e}, using rule-based fallback")
    
    def add_biometric_signal(self, signal: dict):
        """Add a biometric signal to the buffer"""
        self.biometric_buffer.append({
            "timestamp": datetime.utcnow().isoformat(),
            "data": signal,
        })
        if len(self.biometric_buffer) > self.buffer_max_size:
            self.biometric_buffer.pop(0)
    
    def add_behavior_signal(self, signal: dict):
        """Add a behavior signal to the buffer"""
        self.behavior_buffer.append({
            "timestamp": datetime.utcnow().isoformat(),
            "data": signal,
        })
        if len(self.behavior_buffer) > self.buffer_max_size:
            self.behavior_buffer.pop(0)
    
    def add_location_signal(self, signal: dict):
        """Add a location signal to the buffer"""
        self.location_buffer.append({
            "timestamp": datetime.utcnow().isoformat(),
            "data": signal,
        })
        if len(self.location_buffer) > self.buffer_max_size:
            self.location_buffer.pop(0)
    
    def _aggregate_signals(self) -> dict:
        """Aggregate recent signals for analysis"""
        # Get recent biometrics
        recent_hr = []
        recent_hrv = []
        activity = "unknown"
        
        for sig in self.biometric_buffer[-10:]:
            data = sig.get("data", {})
            metrics = data.get("metrics", {})
            if "heart_rate" in metrics:
                recent_hr.append(metrics["heart_rate"])
            if "hrv_ms" in metrics:
                recent_hrv.append(metrics["hrv_ms"])
            if "activity_detected" in data:
                activity = data["activity_detected"]
        
        # Get recent behavior
        skip_count = 0
        volume_trend = 0
        
        for sig in self.behavior_buffer[-10:]:
            event = sig.get("data", {}).get("event", {})
            if event.get("event_type") == "skip":
                skip_count += 1
            if event.get("event_type") == "volume_change":
                volume_trend += event.get("change", 0)
        
        # Get location context
        location = "unknown"
        time_of_day = "unknown"
        
        if self.location_buffer:
            latest_loc = self.location_buffer[-1].get("data", {})
            location = latest_loc.get("location", {}).get("name", "unknown")
            time_of_day = latest_loc.get("time_context", {}).get("time_of_day", "unknown")
        
        return {
            "avg_heart_rate": sum(recent_hr) / len(recent_hr) if recent_hr else 75,
            "avg_hrv": sum(recent_hrv) / len(recent_hrv) if recent_hrv else 50,
            "hr_trend": recent_hr[-1] - recent_hr[0] if len(recent_hr) > 1 else 0,
            "activity": activity,
            "skip_count": skip_count,
            "volume_trend": volume_trend,
            "location": location,
            "time_of_day": time_of_day,
        }
    
    def _rule_based_inference(self, signals: dict) -> MoodState:
        """Fallback rule-based mood inference when AI is not available"""
        hr = signals["avg_heart_rate"]
        hrv = signals["avg_hrv"]
        activity = signals["activity"]
        location = signals["location"]
        skip_count = signals["skip_count"]
        
        # Determine energy level from heart rate
        if hr > 120:
            energy = 0.9
        elif hr > 100:
            energy = 0.7
        elif hr > 85:
            energy = 0.5
        else:
            energy = 0.3
        
        # Determine arousal from HRV (low HRV = high stress/arousal)
        if hrv < 30:
            arousal = 0.9
        elif hrv < 50:
            arousal = 0.6
        else:
            arousal = 0.3
        
        # Determine valence from behavior
        if skip_count > 3:
            valence = 0.3  # Frustrated
        elif skip_count == 0:
            valence = 0.7  # Content
        else:
            valence = 0.5
        
        # Determine primary mood
        if activity == "workout" or location == "gym":
            primary_mood = "energetic"
            energy = max(energy, 0.8)
        elif activity == "stressed" or (hrv < 30 and hr > 90):
            primary_mood = "stressed"
        elif activity in ["sleeping", "relaxed"] or location == "home" and hr < 70:
            primary_mood = "calm"
        elif valence > 0.6 and energy > 0.6:
            primary_mood = "happy"
        elif valence < 0.4 and energy < 0.4:
            primary_mood = "sad"
        elif location == "office":
            primary_mood = "focused"
        else:
            primary_mood = "neutral"
        
        # Calculate recommended BPM range
        bpm_map = {
            "energetic": (120, 180),
            "happy": (100, 140),
            "focused": (90, 120),
            "calm": (60, 90),
            "sad": (60, 85),
            "stressed": (80, 110),
            "neutral": (90, 120),
        }
        
        return MoodState(
            primary_mood=primary_mood,
            energy_level=round(energy, 2),
            valence=round(valence, 2),
            arousal=round(arousal, 2),
            confidence=0.7,
            reasoning=f"Rule-based: HR={hr:.0f}, HRV={hrv:.0f}, Activity={activity}, Location={location}",
            recommended_bpm_range=bpm_map.get(primary_mood, (90, 120)),
        )
    
    async def _gemini_inference(self, signals: dict) -> MoodState:
        """Use Gemini for advanced mood inference"""
        prompt = f"""You are an AI mood analyzer for a music streaming service. Analyze the following user signals and determine their current emotional state for music recommendations.

User Signals:
- Average Heart Rate: {signals['avg_heart_rate']:.0f} bpm
- Heart Rate Variability: {signals['avg_hrv']:.0f} ms
- Heart Rate Trend: {signals['hr_trend']:+.0f} bpm (change over last minute)
- Detected Activity: {signals['activity']}
- Current Location: {signals['location']}
- Time of Day: {signals['time_of_day']}
- Recent Skip Count: {signals['skip_count']} (songs skipped in last 5 minutes)
- Volume Trend: {signals['volume_trend']:+d}% (volume change direction)

Based on these signals, provide a mood analysis in the following JSON format:
{{
    "primary_mood": "<one of: energetic, calm, sad, happy, focused, stressed, romantic, nostalgic>",
    "energy_level": <float 0.0-1.0>,
    "valence": <float 0.0-1.0, where 0=negative, 1=positive>,
    "arousal": <float 0.0-1.0, where 0=calm, 1=excited>,
    "confidence": <float 0.0-1.0>,
    "reasoning": "<brief explanation of your analysis>",
    "recommended_bpm_min": <int>,
    "recommended_bpm_max": <int>
}}

Respond only with the JSON, no additional text."""

        try:
            response = await self.model.generate_content_async(prompt)
            result = json.loads(response.text)
            
            return MoodState(
                primary_mood=result["primary_mood"],
                energy_level=result["energy_level"],
                valence=result["valence"],
                arousal=result["arousal"],
                confidence=result["confidence"],
                reasoning=result["reasoning"],
                recommended_bpm_range=(result["recommended_bpm_min"], result["recommended_bpm_max"]),
            )
        except Exception as e:
            print(f"⚠️ Gemini inference failed: {e}")
            return self._rule_based_inference(signals)
    
    def infer_mood_sync(self) -> MoodState:
        """Synchronous mood inference (uses rule-based)"""
        signals = self._aggregate_signals()
        mood = self._rule_based_inference(signals)
        self.last_mood = mood
        self.last_update = datetime.utcnow()
        return mood
    
    async def infer_mood(self) -> MoodState:
        """Infer current mood from buffered signals"""
        signals = self._aggregate_signals()
        
        if self.gemini_available:
            mood = await self._gemini_inference(signals)
        else:
            mood = self._rule_based_inference(signals)
        
        self.last_mood = mood
        self.last_update = datetime.utcnow()
        return mood
    
    def get_current_mood(self) -> Optional[MoodState]:
        """Get the last computed mood state"""
        return self.last_mood
    
    def set_current_mood(self, mood: MoodState):
        """Manually set the current mood (for user override)"""
        self.last_mood = mood
        self.last_update = datetime.utcnow()


# Singleton instance
mood_engine = MoodEngine()

