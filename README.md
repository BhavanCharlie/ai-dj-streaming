# 🎵 AI DJ: Real-Time Mood-Adaptive Music Streaming

A next-generation AI-powered music streaming system that adapts playlists in real-time based on user physiological signals, behavior patterns, and contextual data.

![AI DJ Dashboard](https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800)

## ✨ Features

- **🫀 Biometric Integration** - Real-time heart rate and HRV monitoring that influences music selection
- **🎭 AI Mood Detection** - Powered by Google Gemini for intelligent mood inference
- **🎵 Smart Recommendations** - BPM, energy, and valence matching for perfect track selection
- **🔄 Smooth Transitions** - Gradual playlist changes, no jarring track switches
- **🎮 Interactive Demo** - Simulate different activities and see music adapt instantly
- **📍 Location Context** - Different vibes for gym, office, home, and more
- **❤️ Feedback Loop** - Like/dislike tracks to personalize recommendations
- **🎧 Audio Playback** - Built-in audio player with visualizer
- **📊 Live Dashboard** - Beautiful real-time visualization of your mood and music

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DATA SOURCES (Producers)                          │
├─────────────────────────────────────────────────────────────────────────┤
│  ⌚ Wearable Data   │  📍 Location      │  🎵 Listening Behavior        │
│  (Heart Rate, HRV)  │  (GPS, Movement)  │  (Skips, Volume, Play/Pause)  │
└────────────┬────────────────┬─────────────────────┬─────────────────────┘
             │                │                     │
             ▼                ▼                     ▼
        ┌─────────────────────────────────────────────────────────────┐
        │                  CONFLUENT KAFKA CLUSTER                     │
        │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
        │  │ biometric-   │ │ location-    │ │ behavior-signals     │ │
        │  │ signals      │ │ context      │ │ topic                │ │
        │  └──────┬───────┘ └──────┬───────┘ └──────────┬───────────┘ │
        └─────────┼────────────────┼────────────────────┼─────────────┘
                  │                │                    │
                  ▼                ▼                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              MOOD INFERENCE ENGINE (Google Cloud AI)         │
        │  ┌───────────────────────────────────────────────────────┐  │
        │  │  Gemini Pro / Vertex AI                               │  │
        │  │  • Multi-signal fusion                                │  │
        │  │  • Mood classification (Energetic/Calm/Sad/Happy)     │  │
        │  │  • Energy level prediction                            │  │
        │  │  • Context-aware recommendations                      │  │
        │  └───────────────────────────────────────────────────────┘  │
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              MUSIC RECOMMENDATION ENGINE                     │
        │  • Mood-to-audio-features mapping                           │
        │  • BPM, Energy, Valence, Danceability matching              │
        │  • Smooth transition generation                             │
        │  • Playlist reordering in real-time                         │
        │  • Spotify API integration (optional)                       │
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              REAL-TIME DASHBOARD                             │
        │  📊 Live biometrics   │  🎭 Current mood   │  🎵 Now playing │
        │  📈 Mood timeline     │  💓 Heart rate     │  🎚️ BPM sync    │
        │  🎧 Audio player      │  ❤️ Like/Dislike   │  📍 Location    │
        └─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### One-Command Start

```bash
# Start everything (Docker + Backend + Frontend)
./run.sh start
```

That's it! The dashboard will be available at **http://localhost:5173**

### Manual Setup

#### Prerequisites

- Python 3.9+
- Node.js 18+
- Docker & Docker Compose
- (Optional) Google Cloud account with Gemini API key
- (Optional) Spotify Developer account

#### 1. Clone and Configure

```bash
# Copy environment template
cp env.template .env

# Edit .env with your API keys (optional but recommended)
# - GEMINI_API_KEY: For AI mood inference
# - SPOTIFY_CLIENT_ID/SECRET: For real track data
```

#### 2. Start Services

```bash
# Option 1: All-in-one
./run.sh start

# Option 2: Step by step
./run.sh docker     # Start Kafka & Redis
./run.sh api        # Start backend (in new terminal)
./run.sh frontend   # Start frontend (in new terminal)
```

#### 3. Access the Dashboard

- **Dashboard**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs
- **Kafka UI**: http://localhost:8080

## 🎮 Usage Guide

### Simulate Activities

1. Click different **Activity buttons** (Workout, Resting, Stressed, etc.)
2. Watch the heart rate change automatically
3. See the mood update in real-time
4. Notice the playlist adapt to your new state

### Manual Heart Rate Control

1. Toggle to **Manual Mode** in the Biometrics panel
2. Drag the slider to simulate different heart rates
3. Higher HR = More energetic music

### Location Context

1. Select your current location (Home, Gym, Office, etc.)
2. Location influences music recommendations
3. Gym = High energy, Home = Relaxed vibes

### Track Feedback

1. Use **👍 Like** to improve future recommendations
2. Use **👎 Dislike** to skip and never play again
3. The AI learns from your preferences

## 📊 Metrics & Signals

| Signal | Description | Impact on Music |
|--------|-------------|-----------------|
| Heart Rate | BPM from wearable | Matches track BPM |
| HRV | Heart rate variability | Stress detection |
| Skip Rate | Songs skipped | Dissatisfaction signal |
| Volume Changes | User adjusting volume | Energy level hint |
| Time of Day | Morning/Evening | Energy appropriateness |
| Location | Gym/Home/Commute | Activity-based selection |
| Likes/Dislikes | User feedback | Personalization |

## 🔧 API Endpoints

### REST API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/mood` | GET | Current mood state |
| `/playlist` | GET | Current playlist |
| `/biometric` | POST | Submit biometric data |
| `/activity` | POST | Set activity |
| `/location` | POST | Set location |
| `/playback/play` | POST | Resume playback |
| `/playback/pause` | POST | Pause playback |
| `/playback/next` | POST | Skip to next |
| `/playback/previous` | POST | Go to previous |
| `/track/feedback` | POST | Like/dislike track |

### WebSocket

Connect to `ws://localhost:8000/ws` for real-time updates.

## 🔑 Optional Integrations

### Spotify API (Recommended)

Get real album art and audio previews:

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create an app
3. Add credentials to `.env`:
   ```
   SPOTIFY_CLIENT_ID=your_client_id
   SPOTIFY_CLIENT_SECRET=your_client_secret
   ```

### Google Gemini AI

Enable AI-powered mood inference:

1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to `.env`:
   ```
   GEMINI_API_KEY=your_api_key
   ```

## 📁 Project Structure

```
ai-dj-streaming/
├── backend/
│   ├── api/
│   │   └── main.py          # FastAPI server & WebSocket
│   ├── producers/           # Kafka data producers
│   │   ├── biometric_producer.py
│   │   ├── location_producer.py
│   │   └── behavior_producer.py
│   ├── consumers/           # Kafka consumers
│   │   └── mood_consumer.py
│   ├── services/
│   │   ├── mood_engine.py       # AI mood inference
│   │   ├── music_recommender.py # Track recommendations
│   │   └── spotify_service.py   # Spotify API integration
│   └── config.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioPlayer.tsx     # Audio playback + visualizer
│   │   │   ├── HeartRateMonitor.tsx
│   │   │   ├── MoodDisplay.tsx
│   │   │   ├── NowPlaying.tsx
│   │   │   ├── Playlist.tsx
│   │   │   ├── ActivityControl.tsx
│   │   │   ├── LocationControl.tsx
│   │   │   └── MoodTimeline.tsx
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts
│   │   └── App.tsx
│   └── package.json
├── docker-compose.yml       # Kafka, Zookeeper, Redis
├── run.sh                   # One-command startup
├── env.template             # Environment configuration
└── requirements.txt
```

## 🛠️ Development

### Run Individual Components

```bash
# Backend only
./run.sh api

# Frontend only
./run.sh frontend

# Docker services only
./run.sh docker

# Stop everything
./run.sh stop
```

### Install Dependencies Only

```bash
./run.sh install
```

## 🎯 Demo Tips

1. **Live Heart Rate**: Use the slider to simulate dramatic heart rate changes
2. **Before/After**: Show playlist change when switching from "Resting" to "Workout"
3. **Mood Timeline**: Watch the graph update as mood changes
4. **AI Explanations**: Read the reasoning in the mood panel
5. **Audio Visualizer**: See the frequency bars respond to music

## 🏆 Built For

**Confluent + Google Cloud Hackathon**

Demonstrating real-time streaming with:
- Apache Kafka for event streaming
- Google Gemini for AI inference
- React for beautiful visualization
- WebSockets for live updates

## 📄 License

MIT License - Built with 💜

---

**Made with ❤️ by AI DJ Team**
