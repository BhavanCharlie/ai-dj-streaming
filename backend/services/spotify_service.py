"""
Spotify Service
Integrates with Spotify API for real track data, album art, and audio previews
"""
import os
import base64
import httpx
from typing import List, Optional, Dict
from dataclasses import dataclass
import asyncio
from datetime import datetime, timedelta
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import spotify_config


@dataclass
class SpotifyTrack:
    """Represents a track from Spotify"""
    id: str
    name: str
    artist: str
    album: str
    album_art: str
    preview_url: Optional[str]
    duration_ms: int
    popularity: int
    # Audio features
    bpm: float
    energy: float
    valence: float
    danceability: float
    acousticness: float
    instrumentalness: float
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "artist": self.artist,
            "album": self.album,
            "album_art": self.album_art,
            "preview_url": self.preview_url,
            "duration_ms": self.duration_ms,
            "bpm": round(self.bpm),
            "energy": round(self.energy, 2),
            "valence": round(self.valence, 2),
            "danceability": round(self.danceability, 2),
            "acousticness": round(self.acousticness, 2),
            "instrumentalness": round(self.instrumentalness, 2),
            "genre": self._infer_genre(),
        }
    
    def _infer_genre(self) -> str:
        """Infer genre from audio features"""
        if self.acousticness > 0.7:
            return "acoustic"
        if self.instrumentalness > 0.5:
            return "instrumental"
        if self.energy > 0.8 and self.danceability > 0.7:
            return "dance"
        if self.energy > 0.7:
            return "energetic"
        if self.valence < 0.3:
            return "melancholic"
        if self.valence > 0.7:
            return "upbeat"
        return "pop"


class SpotifyService:
    """
    Service for interacting with Spotify API
    """
    
    def __init__(self):
        self.client_id = spotify_config.client_id
        self.client_secret = spotify_config.client_secret
        self.access_token: Optional[str] = None
        self.token_expires: Optional[datetime] = None
        self.base_url = "https://api.spotify.com/v1"
        self._client: Optional[httpx.AsyncClient] = None
        
        # Cache for tracks
        self._track_cache: Dict[str, SpotifyTrack] = {}
        self._playlist_cache: Dict[str, List[SpotifyTrack]] = {}
    
    @property
    def is_configured(self) -> bool:
        return bool(self.client_id and self.client_secret)
    
    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None:
            self._client = httpx.AsyncClient(timeout=30.0)
        return self._client
    
    async def _get_token(self) -> str:
        """Get or refresh access token"""
        if self.access_token and self.token_expires and datetime.utcnow() < self.token_expires:
            return self.access_token
        
        if not self.is_configured:
            raise ValueError("Spotify credentials not configured")
        
        client = await self._get_client()
        
        # Encode credentials
        credentials = f"{self.client_id}:{self.client_secret}"
        encoded = base64.b64encode(credentials.encode()).decode()
        
        response = await client.post(
            "https://accounts.spotify.com/api/token",
            headers={
                "Authorization": f"Basic {encoded}",
                "Content-Type": "application/x-www-form-urlencoded",
            },
            data={"grant_type": "client_credentials"},
        )
        response.raise_for_status()
        data = response.json()
        
        self.access_token = data["access_token"]
        self.token_expires = datetime.utcnow() + timedelta(seconds=data["expires_in"] - 60)
        
        print("✅ Spotify access token obtained")
        return self.access_token
    
    async def _api_request(self, endpoint: str, params: Optional[dict] = None) -> dict:
        """Make authenticated API request"""
        token = await self._get_token()
        client = await self._get_client()
        
        response = await client.get(
            f"{self.base_url}/{endpoint}",
            headers={"Authorization": f"Bearer {token}"},
            params=params,
        )
        response.raise_for_status()
        return response.json()
    
    async def get_audio_features(self, track_ids: List[str]) -> Dict[str, dict]:
        """Get audio features for multiple tracks"""
        if not track_ids:
            return {}
        
        # Spotify allows max 100 IDs per request
        chunks = [track_ids[i:i + 100] for i in range(0, len(track_ids), 100)]
        features = {}
        
        for chunk in chunks:
            data = await self._api_request("audio-features", {"ids": ",".join(chunk)})
            for feature in data.get("audio_features", []):
                if feature:
                    features[feature["id"]] = feature
        
        return features
    
    async def search_tracks(
        self,
        query: str,
        limit: int = 20,
        market: str = "US"
    ) -> List[SpotifyTrack]:
        """Search for tracks"""
        data = await self._api_request(
            "search",
            {"q": query, "type": "track", "limit": limit, "market": market}
        )
        
        tracks = data.get("tracks", {}).get("items", [])
        if not tracks:
            return []
        
        # Get audio features
        track_ids = [t["id"] for t in tracks]
        features = await self.get_audio_features(track_ids)
        
        result = []
        for track in tracks:
            feature = features.get(track["id"], {})
            spotify_track = self._parse_track(track, feature)
            if spotify_track:
                result.append(spotify_track)
                self._track_cache[spotify_track.id] = spotify_track
        
        return result
    
    async def get_recommendations(
        self,
        seed_genres: Optional[List[str]] = None,
        seed_tracks: Optional[List[str]] = None,
        seed_artists: Optional[List[str]] = None,
        target_energy: Optional[float] = None,
        target_valence: Optional[float] = None,
        target_tempo: Optional[float] = None,
        min_tempo: Optional[float] = None,
        max_tempo: Optional[float] = None,
        limit: int = 20,
        market: str = "US"
    ) -> List[SpotifyTrack]:
        """Get track recommendations based on seeds and audio features"""
        params = {"limit": limit, "market": market}
        
        if seed_genres:
            params["seed_genres"] = ",".join(seed_genres[:5])
        if seed_tracks:
            params["seed_tracks"] = ",".join(seed_tracks[:5])
        if seed_artists:
            params["seed_artists"] = ",".join(seed_artists[:5])
        
        # Target audio features
        if target_energy is not None:
            params["target_energy"] = target_energy
        if target_valence is not None:
            params["target_valence"] = target_valence
        if target_tempo is not None:
            params["target_tempo"] = target_tempo
        if min_tempo is not None:
            params["min_tempo"] = min_tempo
        if max_tempo is not None:
            params["max_tempo"] = max_tempo
        
        # Ensure at least one seed is provided
        if not any([seed_genres, seed_tracks, seed_artists]):
            params["seed_genres"] = "pop"
        
        data = await self._api_request("recommendations", params)
        
        tracks = data.get("tracks", [])
        if not tracks:
            return []
        
        # Get audio features
        track_ids = [t["id"] for t in tracks]
        features = await self.get_audio_features(track_ids)
        
        result = []
        for track in tracks:
            feature = features.get(track["id"], {})
            spotify_track = self._parse_track(track, feature)
            if spotify_track:
                result.append(spotify_track)
                self._track_cache[spotify_track.id] = spotify_track
        
        return result
    
    async def get_mood_based_tracks(
        self,
        mood: str,
        energy_level: float,
        valence: float,
        bpm_range: tuple,
        limit: int = 20
    ) -> List[SpotifyTrack]:
        """Get tracks based on mood parameters"""
        
        # Map moods to Spotify genre seeds
        mood_genres = {
            "energetic": ["dance", "electronic", "hip-hop"],
            "calm": ["ambient", "chill", "acoustic"],
            "happy": ["pop", "dance", "happy"],
            "sad": ["sad", "acoustic", "piano"],
            "focused": ["study", "classical", "ambient"],
            "stressed": ["chill", "acoustic", "sleep"],
            "romantic": ["romance", "r-n-b", "soul"],
            "nostalgic": ["indie", "folk", "acoustic"],
        }
        
        genres = mood_genres.get(mood, ["pop"])
        
        return await self.get_recommendations(
            seed_genres=genres,
            target_energy=energy_level,
            target_valence=valence,
            min_tempo=bpm_range[0],
            max_tempo=bpm_range[1],
            limit=limit,
        )
    
    def _parse_track(self, track_data: dict, features: dict) -> Optional[SpotifyTrack]:
        """Parse Spotify API response into SpotifyTrack"""
        try:
            # Get album art (prefer 300x300)
            images = track_data.get("album", {}).get("images", [])
            album_art = ""
            for img in images:
                if img.get("width", 0) == 300:
                    album_art = img["url"]
                    break
            if not album_art and images:
                album_art = images[0]["url"]
            
            # Get artist name
            artists = track_data.get("artists", [])
            artist_name = artists[0]["name"] if artists else "Unknown Artist"
            
            return SpotifyTrack(
                id=track_data["id"],
                name=track_data["name"],
                artist=artist_name,
                album=track_data.get("album", {}).get("name", "Unknown Album"),
                album_art=album_art,
                preview_url=track_data.get("preview_url"),
                duration_ms=track_data.get("duration_ms", 0),
                popularity=track_data.get("popularity", 0),
                bpm=features.get("tempo", 120),
                energy=features.get("energy", 0.5),
                valence=features.get("valence", 0.5),
                danceability=features.get("danceability", 0.5),
                acousticness=features.get("acousticness", 0.3),
                instrumentalness=features.get("instrumentalness", 0.0),
            )
        except Exception as e:
            print(f"Error parsing track: {e}")
            return None
    
    async def close(self):
        """Close the HTTP client"""
        if self._client:
            await self._client.aclose()


# Singleton instance
spotify_service = SpotifyService()

