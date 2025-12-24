"""
Music Recommendation Engine
Maps mood states to music recommendations with smooth transitions
Supports both local track database and Spotify API
"""
import random
import asyncio
from typing import List, Optional, Dict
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
    album: str = ""
    duration_ms: int = 180000
    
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
            "album": self.album,
            "duration_ms": self.duration_ms,
        }


# Sample track database with real preview URLs (in production, use Spotify API)
TRACK_DATABASE = [
    # High Energy / Workout - Using public domain or sample audio URLs
    Track("1", "Blinding Lights", "The Weeknd", 171, 0.80, 0.50, 0.51, 0.00, 0.00, "synth-pop", 
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300", ""),
    Track("2", "Levitating", "Dua Lipa", 103, 0.82, 0.91, 0.70, 0.03, 0.00, "disco-pop",
          "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300", ""),
    Track("3", "Uptown Funk", "Bruno Mars", 115, 0.90, 0.93, 0.87, 0.00, 0.00, "funk",
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300", ""),
    Track("4", "Can't Stop the Feeling", "Justin Timberlake", 113, 0.83, 0.93, 0.88, 0.02, 0.00, "dance-pop",
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300", ""),
    Track("5", "Physical", "Dua Lipa", 124, 0.82, 0.70, 0.78, 0.01, 0.00, "synth-pop",
          "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300", ""),
    Track("6", "Don't Start Now", "Dua Lipa", 124, 0.79, 0.68, 0.79, 0.01, 0.00, "nu-disco",
          "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300", ""),
    Track("7", "Lose Yourself", "Eminem", 171, 0.92, 0.35, 0.60, 0.00, 0.00, "hip-hop",
          "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300", ""),
    Track("8", "Eye of the Tiger", "Survivor", 109, 0.85, 0.55, 0.55, 0.02, 0.00, "rock",
          "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300", ""),
    Track("9", "Stronger", "Kanye West", 104, 0.78, 0.48, 0.70, 0.02, 0.00, "hip-hop",
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300", ""),
    Track("10", "Thunder", "Imagine Dragons", 168, 0.82, 0.60, 0.55, 0.01, 0.00, "alt-rock",
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300", ""),
    
    # Calm / Relaxing
    Track("11", "Chill Vibes", "Lo-Fi Beats", 75, 0.30, 0.60, 0.65, 0.80, 0.70, "lo-fi",
          "https://images.unsplash.com/photo-1528722828814-77b9b83aafb2?w=300", ""),
    Track("12", "Weightless", "Marconi Union", 60, 0.15, 0.40, 0.20, 0.90, 0.95, "ambient",
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300", ""),
    Track("13", "Breathe", "Télépopmusik", 90, 0.35, 0.55, 0.55, 0.60, 0.40, "electronic",
          "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=300", ""),
    Track("14", "Sunset Lover", "Petit Biscuit", 100, 0.45, 0.65, 0.60, 0.40, 0.50, "electronic",
          "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=300", ""),
    Track("15", "Intro", "The xx", 108, 0.40, 0.50, 0.45, 0.50, 0.90, "indie",
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300", ""),
    
    # Sad / Melancholic
    Track("16", "Someone Like You", "Adele", 68, 0.30, 0.20, 0.50, 0.75, 0.00, "pop-ballad",
          "https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=300", ""),
    Track("17", "Fix You", "Coldplay", 69, 0.35, 0.25, 0.30, 0.40, 0.10, "alt-rock",
          "https://images.unsplash.com/photo-1499946981954-e7f4b234d7fa?w=300", ""),
    Track("18", "Hurt", "Johnny Cash", 70, 0.25, 0.20, 0.25, 0.80, 0.00, "country",
          "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=300", ""),
    Track("19", "Mad World", "Gary Jules", 88, 0.30, 0.15, 0.35, 0.85, 0.00, "indie",
          "https://images.unsplash.com/photo-1509343256512-d77a5cb3791b?w=300", ""),
    Track("20", "The Night We Met", "Lord Huron", 83, 0.40, 0.25, 0.45, 0.60, 0.00, "indie-folk",
          "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300", ""),
    
    # Happy / Upbeat
    Track("21", "Happy", "Pharrell", 160, 0.82, 0.96, 0.65, 0.22, 0.00, "pop",
          "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300", ""),
    Track("22", "Walking on Sunshine", "Katrina & The Waves", 110, 0.88, 0.95, 0.75, 0.05, 0.00, "pop-rock",
          "https://images.unsplash.com/photo-1489549132488-d00b7eee80f1?w=300", ""),
    Track("23", "Good as Hell", "Lizzo", 96, 0.70, 0.88, 0.75, 0.10, 0.00, "pop",
          "https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?w=300", ""),
    Track("24", "I Gotta Feeling", "Black Eyed Peas", 128, 0.75, 0.85, 0.82, 0.02, 0.00, "dance-pop",
          "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=300", ""),
    Track("25", "Shake It Off", "Taylor Swift", 160, 0.80, 0.94, 0.75, 0.01, 0.00, "pop",
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300", ""),
    
    # Focus / Study
    Track("26", "Experience", "Ludovico Einaudi", 76, 0.25, 0.35, 0.15, 0.95, 0.90, "classical",
          "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300", ""),
    Track("27", "Nuvole Bianche", "Ludovico Einaudi", 70, 0.20, 0.40, 0.10, 0.98, 0.95, "classical",
          "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300", ""),
    Track("28", "Time", "Hans Zimmer", 68, 0.45, 0.30, 0.20, 0.70, 0.85, "soundtrack",
          "https://images.unsplash.com/photo-1477233534935-f5e6fe7c1159?w=300", ""),
    Track("29", "Divenire", "Ludovico Einaudi", 90, 0.35, 0.45, 0.15, 0.90, 0.88, "classical",
          "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=300", ""),
    Track("30", "A Moment Apart", "ODESZA", 110, 0.55, 0.50, 0.55, 0.30, 0.60, "electronic",
          "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300", ""),
    
    # Stressed (calming but with some energy)
    Track("31", "Breathe Me", "Sia", 75, 0.35, 0.30, 0.35, 0.70, 0.00, "indie-pop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300", ""),
    Track("32", "Skinny Love", "Bon Iver", 76, 0.30, 0.25, 0.40, 0.85, 0.00, "indie-folk",
          "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=300", ""),
    Track("33", "Holocene", "Bon Iver", 106, 0.35, 0.35, 0.30, 0.75, 0.20, "indie-folk",
          "https://images.unsplash.com/photo-1464852045489-bccb7d17fe39?w=300", ""),
    Track("34", "Ocean Eyes", "Billie Eilish", 72, 0.35, 0.35, 0.40, 0.50, 0.00, "electropop",
          "https://images.unsplash.com/photo-1476673160081-cf065607f449?w=300", ""),
    Track("35", "Spiegel im Spiegel", "Arvo Pärt", 60, 0.10, 0.40, 0.05, 0.98, 0.95, "classical",
          "https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?w=300", ""),
]


class MusicRecommender:
    """
    Recommends music based on mood state with smooth transitions
    Supports both local database and Spotify API
    """
    
    def __init__(self):
        self.tracks = TRACK_DATABASE
        self.current_playlist: List[Track] = []
        self.last_mood: Optional[MoodState] = None
        self.transition_smoothness = 0.3
        self.use_spotify = False
        self._spotify_service = None
        
        # Track playback state
        self.current_track_index = 0
        self.is_playing = False
        self.liked_tracks: List[str] = []
        self.disliked_tracks: List[str] = []
        
        # Try to initialize Spotify
        self._init_spotify()
    
    def _init_spotify(self):
        """Initialize Spotify service if configured"""
        try:
            from services.spotify_service import spotify_service
            if spotify_service.is_configured:
                self._spotify_service = spotify_service
                self.use_spotify = True
                print("✅ Spotify integration enabled")
            else:
                print("ℹ️ Spotify not configured, using local database")
        except Exception as e:
            print(f"ℹ️ Spotify init failed: {e}, using local database")
    
    def _score_track(self, track: Track, mood: MoodState) -> float:
        """
        Score a track based on how well it matches the mood
        Higher score = better match
        """
        # Penalize disliked tracks heavily
        if track.id in self.disliked_tracks:
            return -1.0
        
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
        
        # Bonus for liked tracks
        if track.id in self.liked_tracks:
            total_score += 0.15
        
        return min(1.0, total_score)
    
    def recommend_tracks(self, mood: MoodState, count: int = 10) -> List[Track]:
        """Get track recommendations for the given mood"""
        # Score all tracks
        scored_tracks = [
            (track, self._score_track(track, mood))
            for track in self.tracks
            if self._score_track(track, mood) >= 0  # Exclude disliked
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
    
    async def recommend_tracks_spotify(self, mood: MoodState, count: int = 10) -> List[Track]:
        """Get track recommendations from Spotify API"""
        if not self._spotify_service:
            return self.recommend_tracks(mood, count)
        
        try:
            spotify_tracks = await self._spotify_service.get_mood_based_tracks(
                mood=mood.primary_mood,
                energy_level=mood.energy_level,
                valence=mood.valence,
                bpm_range=mood.recommended_bpm_range,
                limit=count,
            )
            
            # Convert SpotifyTrack to Track
            tracks = []
            for st in spotify_tracks:
                track = Track(
                    id=st.id,
                    name=st.name,
                    artist=st.artist,
                    bpm=int(st.bpm),
                    energy=st.energy,
                    valence=st.valence,
                    danceability=st.danceability,
                    acousticness=st.acousticness,
                    instrumentalness=st.instrumentalness,
                    genre=st._infer_genre(),
                    album_art=st.album_art,
                    preview_url=st.preview_url or "",
                    album=st.album,
                    duration_ms=st.duration_ms,
                )
                tracks.append(track)
            
            return tracks if tracks else self.recommend_tracks(mood, count)
            
        except Exception as e:
            print(f"⚠️ Spotify recommendation failed: {e}")
            return self.recommend_tracks(mood, count)
    
    def get_transition_playlist(
        self, 
        from_mood: Optional[MoodState], 
        to_mood: MoodState,
        count: int = 5
    ) -> List[Track]:
        """Get a playlist that transitions smoothly between moods"""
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
        """Update the current playlist based on new mood"""
        if self.last_mood and self.last_mood.primary_mood == mood.primary_mood:
            # Same mood, minor adjustments
            new_tracks = self.recommend_tracks(mood, 3)
            action = "refresh"
        else:
            # Mood changed, create transition
            new_tracks = self.get_transition_playlist(self.last_mood, mood, 8)
            action = "transition"
            self.current_track_index = 0
        
        self.current_playlist = new_tracks
        self.last_mood = mood
        self.is_playing = True
        
        return {
            "action": action,
            "mood": mood.to_dict(),
            "playlist": [t.to_dict() for t in new_tracks],
            "now_playing": new_tracks[0].to_dict() if new_tracks else None,
            "up_next": [t.to_dict() for t in new_tracks[1:4]] if len(new_tracks) > 1 else [],
            "is_playing": self.is_playing,
        }
    
    def get_current_playlist(self) -> List[dict]:
        """Get the current playlist as dicts"""
        return [t.to_dict() for t in self.current_playlist]
    
    def get_current_track(self) -> Optional[dict]:
        """Get the currently playing track"""
        if self.current_playlist and 0 <= self.current_track_index < len(self.current_playlist):
            return self.current_playlist[self.current_track_index].to_dict()
        return None
    
    def next_track(self) -> Optional[dict]:
        """Skip to next track"""
        if self.current_playlist:
            self.current_track_index = (self.current_track_index + 1) % len(self.current_playlist)
            return self.get_current_track()
        return None
    
    def previous_track(self) -> Optional[dict]:
        """Go to previous track"""
        if self.current_playlist:
            self.current_track_index = (self.current_track_index - 1) % len(self.current_playlist)
            return self.get_current_track()
        return None
    
    def toggle_play(self) -> bool:
        """Toggle play/pause state"""
        self.is_playing = not self.is_playing
        return self.is_playing
    
    def like_track(self, track_id: str) -> bool:
        """Like a track (improves future recommendations)"""
        if track_id not in self.liked_tracks:
            self.liked_tracks.append(track_id)
            # Remove from disliked if present
            if track_id in self.disliked_tracks:
                self.disliked_tracks.remove(track_id)
            return True
        return False
    
    def dislike_track(self, track_id: str) -> bool:
        """Dislike a track (removes from future recommendations)"""
        if track_id not in self.disliked_tracks:
            self.disliked_tracks.append(track_id)
            # Remove from liked if present
            if track_id in self.liked_tracks:
                self.liked_tracks.remove(track_id)
            return True
        return False
    
    def get_playback_state(self) -> dict:
        """Get current playback state"""
        return {
            "is_playing": self.is_playing,
            "current_track": self.get_current_track(),
            "current_index": self.current_track_index,
            "playlist_length": len(self.current_playlist),
            "liked_count": len(self.liked_tracks),
            "disliked_count": len(self.disliked_tracks),
        }


# Singleton instance
music_recommender = MusicRecommender()
