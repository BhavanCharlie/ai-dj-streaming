"""
Music Recommendation Engine
Maps mood states to music recommendations with smooth transitions
"""
import random
from typing import List, Optional
from dataclasses import dataclass
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.mood_engine import MoodState


@dataclass
class Track:
    """Represents a music track with audio features"""
    id: str
    name: str
    artist: str
    bpm: int
    energy: float  # 0.0 to 1.0
    valence: float  # 0.0 to 1.0
    danceability: float  # 0.0 to 1.0
    acousticness: float  # 0.0 to 1.0
    instrumentalness: float  # 0.0 to 1.0
    genre: str
    album_art: str = ""
    preview_url: str = ""
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "artist": self.artist,
            "bpm": self.bpm,
            "energy": self.energy,
            "valence": self.valence,
            "danceability": self.danceability,
            "acousticness": self.acousticness,
            "instrumentalness": self.instrumentalness,
            "genre": self.genre,
            "album_art": self.album_art,
            "preview_url": self.preview_url,
        }


# Sample track database (in production, this would come from Spotify API)
TRACK_DATABASE = [
    # High Energy / Workout
    Track("1", "Blinding Lights", "The Weeknd", 171, 0.80, 0.50, 0.51, 0.00, 0.00, "synth-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("2", "Levitating", "Dua Lipa", 103, 0.82, 0.91, 0.70, 0.03, 0.00, "disco-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("3", "Uptown Funk", "Bruno Mars", 115, 0.90, 0.93, 0.87, 0.00, 0.00, "funk", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("4", "Can't Stop the Feeling", "Justin Timberlake", 113, 0.83, 0.93, 0.88, 0.02, 0.00, "dance-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("5", "Physical", "Dua Lipa", 124, 0.82, 0.70, 0.78, 0.01, 0.00, "synth-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("6", "Don't Start Now", "Dua Lipa", 124, 0.79, 0.68, 0.79, 0.01, 0.00, "nu-disco", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("7", "Lose Yourself", "Eminem", 171, 0.92, 0.35, 0.60, 0.00, 0.00, "hip-hop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("8", "Eye of the Tiger", "Survivor", 109, 0.85, 0.55, 0.55, 0.02, 0.00, "rock", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("9", "Stronger", "Kanye West", 104, 0.78, 0.48, 0.70, 0.02, 0.00, "hip-hop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("10", "Thunder", "Imagine Dragons", 168, 0.82, 0.60, 0.55, 0.01, 0.00, "alt-rock", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    
    # Calm / Relaxing
    Track("11", "Chill Vibes", "Lo-Fi Beats", 75, 0.30, 0.60, 0.65, 0.80, 0.70, "lo-fi", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("12", "Weightless", "Marconi Union", 60, 0.15, 0.40, 0.20, 0.90, 0.95, "ambient", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("13", "Breathe", "Télépopmusik", 90, 0.35, 0.55, 0.55, 0.60, 0.40, "electronic", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("14", "Sunset Lover", "Petit Biscuit", 100, 0.45, 0.65, 0.60, 0.40, 0.50, "electronic", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("15", "Intro", "The xx", 108, 0.40, 0.50, 0.45, 0.50, 0.90, "indie", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    
    # Sad / Melancholic
    Track("16", "Someone Like You", "Adele", 68, 0.30, 0.20, 0.50, 0.75, 0.00, "pop-ballad", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("17", "Fix You", "Coldplay", 69, 0.35, 0.25, 0.30, 0.40, 0.10, "alt-rock", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("18", "Hurt", "Johnny Cash", 70, 0.25, 0.20, 0.25, 0.80, 0.00, "country", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("19", "Mad World", "Gary Jules", 88, 0.30, 0.15, 0.35, 0.85, 0.00, "indie", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("20", "The Night We Met", "Lord Huron", 83, 0.40, 0.25, 0.45, 0.60, 0.00, "indie-folk", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    
    # Happy / Upbeat
    Track("21", "Happy", "Pharrell", 160, 0.82, 0.96, 0.65, 0.22, 0.00, "pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("22", "Walking on Sunshine", "Katrina & The Waves", 110, 0.88, 0.95, 0.75, 0.05, 0.00, "pop-rock", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("23", "Good as Hell", "Lizzo", 96, 0.70, 0.88, 0.75, 0.10, 0.00, "pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("24", "I Gotta Feeling", "Black Eyed Peas", 128, 0.75, 0.85, 0.82, 0.02, 0.00, "dance-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("25", "Shake It Off", "Taylor Swift", 160, 0.80, 0.94, 0.75, 0.01, 0.00, "pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    
    # Focus / Study
    Track("26", "Experience", "Ludovico Einaudi", 76, 0.25, 0.35, 0.15, 0.95, 0.90, "classical", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("27", "Nuvole Bianche", "Ludovico Einaudi", 70, 0.20, 0.40, 0.10, 0.98, 0.95, "classical", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("28", "Time", "Hans Zimmer", 68, 0.45, 0.30, 0.20, 0.70, 0.85, "soundtrack", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("29", "Divenire", "Ludovico Einaudi", 90, 0.35, 0.45, 0.15, 0.90, 0.88, "classical", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("30", "A Moment Apart", "ODESZA", 110, 0.55, 0.50, 0.55, 0.30, 0.60, "electronic", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    
    # Stressed (calming but with some energy)
    Track("31", "Breathe Me", "Sia", 75, 0.35, 0.30, 0.35, 0.70, 0.00, "indie-pop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("32", "Skinny Love", "Bon Iver", 76, 0.30, 0.25, 0.40, 0.85, 0.00, "indie-folk", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("33", "Holocene", "Bon Iver", 106, 0.35, 0.35, 0.30, 0.75, 0.20, "indie-folk", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("34", "Ocean Eyes", "Billie Eilish", 72, 0.35, 0.35, 0.40, 0.50, 0.00, "electropop", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
    Track("35", "Spiegel im Spiegel", "Arvo Pärt", 60, 0.10, 0.40, 0.05, 0.98, 0.95, "classical", "https://i.scdn.co/image/ab67616d0000b273.jpg"),
]


class MusicRecommender:
    """
    Recommends music based on mood state with smooth transitions
    """
    
    def __init__(self):
        self.tracks = TRACK_DATABASE
        self.current_playlist: List[Track] = []
        self.last_mood: Optional[MoodState] = None
        self.transition_smoothness = 0.3  # How gradual transitions should be
    
    def _score_track(self, track: Track, mood: MoodState) -> float:
        """
        Score a track based on how well it matches the mood
        Higher score = better match
        """
        min_bpm, max_bpm = mood.recommended_bpm_range
        
        # BPM score (0-1, higher if within range)
        if min_bpm <= track.bpm <= max_bpm:
            bpm_score = 1.0
        else:
            distance = min(abs(track.bpm - min_bpm), abs(track.bpm - max_bpm))
            bpm_score = max(0, 1 - distance / 50)
        
        # Energy match score
        energy_score = 1 - abs(track.energy - mood.energy_level)
        
        # Valence match score
        valence_score = 1 - abs(track.valence - mood.valence)
        
        # Arousal match (using danceability as proxy)
        arousal_score = 1 - abs(track.danceability - mood.arousal)
        
        # Weighted combination
        total_score = (
            bpm_score * 0.25 +
            energy_score * 0.35 +
            valence_score * 0.25 +
            arousal_score * 0.15
        )
        
        # Bonus for mood-specific genres
        genre_bonuses = {
            "energetic": ["dance-pop", "hip-hop", "rock", "funk"],
            "calm": ["ambient", "lo-fi", "classical"],
            "sad": ["pop-ballad", "indie-folk", "country"],
            "happy": ["pop", "dance-pop", "disco-pop"],
            "focused": ["classical", "soundtrack", "electronic", "ambient"],
            "stressed": ["indie-folk", "classical", "ambient"],
        }
        
        if track.genre in genre_bonuses.get(mood.primary_mood, []):
            total_score += 0.1
        
        return min(1.0, total_score)
    
    def recommend_tracks(self, mood: MoodState, count: int = 10) -> List[Track]:
        """
        Get track recommendations for the given mood
        """
        # Score all tracks
        scored_tracks = [
            (track, self._score_track(track, mood))
            for track in self.tracks
        ]
        
        # Sort by score
        scored_tracks.sort(key=lambda x: x[1], reverse=True)
        
        # Add some randomness to avoid always same tracks
        top_tracks = scored_tracks[:count * 2]
        random.shuffle(top_tracks)
        
        # Select tracks while ensuring variety
        selected = []
        selected_artists = set()
        
        for track, score in top_tracks:
            if len(selected) >= count:
                break
            if track.artist not in selected_artists or len(selected_artists) > count // 2:
                selected.append(track)
                selected_artists.add(track.artist)
        
        return selected
    
    def get_transition_playlist(
        self, 
        from_mood: Optional[MoodState], 
        to_mood: MoodState,
        count: int = 5
    ) -> List[Track]:
        """
        Get a playlist that transitions smoothly between moods
        """
        if from_mood is None:
            return self.recommend_tracks(to_mood, count)
        
        # Create intermediate mood for transition
        transition_mood = MoodState(
            primary_mood=to_mood.primary_mood,
            energy_level=(from_mood.energy_level + to_mood.energy_level) / 2,
            valence=(from_mood.valence + to_mood.valence) / 2,
            arousal=(from_mood.arousal + to_mood.arousal) / 2,
            confidence=to_mood.confidence,
            reasoning="Transition mood",
            recommended_bpm_range=(
                (from_mood.recommended_bpm_range[0] + to_mood.recommended_bpm_range[0]) // 2,
                (from_mood.recommended_bpm_range[1] + to_mood.recommended_bpm_range[1]) // 2,
            ),
        )
        
        # Get tracks for transition
        transition_tracks = self.recommend_tracks(transition_mood, count // 2)
        target_tracks = self.recommend_tracks(to_mood, count - len(transition_tracks))
        
        return transition_tracks + target_tracks
    
    def update_playlist(self, mood: MoodState) -> dict:
        """
        Update the current playlist based on new mood
        Returns playlist update info
        """
        if self.last_mood and self.last_mood.primary_mood == mood.primary_mood:
            # Same mood, minor adjustments
            new_tracks = self.recommend_tracks(mood, 3)
            action = "refresh"
        else:
            # Mood changed, create transition
            new_tracks = self.get_transition_playlist(self.last_mood, mood, 8)
            action = "transition"
        
        self.current_playlist = new_tracks
        self.last_mood = mood
        
        return {
            "action": action,
            "mood": mood.to_dict(),
            "playlist": [t.to_dict() for t in new_tracks],
            "now_playing": new_tracks[0].to_dict() if new_tracks else None,
            "up_next": [t.to_dict() for t in new_tracks[1:4]] if len(new_tracks) > 1 else [],
        }
    
    def get_current_playlist(self) -> List[dict]:
        """Get the current playlist as dicts"""
        return [t.to_dict() for t in self.current_playlist]


# Singleton instance
music_recommender = MusicRecommender()

