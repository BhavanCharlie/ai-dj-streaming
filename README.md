# 🎵 AI DJ: Real-Time Mood-Adaptive Music Streaming

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Confluent](https://img.shields.io/badge/Confluent-Kafka-blue)](https://www.confluent.io/)
[![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Gemini%20AI-red)](https://cloud.google.com/)
[![Python](https://img.shields.io/badge/Python-3.9+-blue)](https://python.org/)
[![React](https://img.shields.io/badge/React-18+-61dafb)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688)](https://fastapi.tiangolo.com/)

> **Confluent + Google Cloud Hackathon Submission**
> 
> Unleashing the power of AI on data in motion! A next-generation music streaming application that uses real-time biometric data streams, processes them with Google Gemini AI, and delivers dynamic mood-adaptive playlists.

![AI DJ Dashboard](https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800)

## 🎯 Challenge: Confluent

**"Build a next-generation AI application using Confluent and Google Cloud. Apply advanced AI/ML models to any real-time data stream to generate predictions, create dynamic experiences, or solve a compelling problem in a novel way."**

### Our Solution

AI DJ streams real-time physiological signals (heart rate, HRV, activity) through **Confluent Kafka**, processes them with **Google Gemini Pro** for mood inference, and dynamically adapts music playlists - all in under 1 second.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🫀 **Real-Time Biometrics** | Stream heart rate & HRV data through Kafka |
| 🧠 **AI Mood Detection** | Gemini Pro analyzes signals for mood inference |
| 🎵 **Dynamic Playlists** | Music adapts instantly to your emotional state |
| 📍 **Location Context** | Different vibes for gym, office, home |
| 🎉 **Party Mode** | Fun visual effects for celebrations |
| 🤖 **AI DJ Assistant** | Chat with the DJ about music choices |
| ⌨️ **Keyboard Shortcuts** | Quick controls for power users |
| 📊 **Session Stats** | Track your listening patterns |
| 🎧 **Audio Player** | Built-in player with visualizer |
| ❤️ **Feedback Loop** | Like/dislike to improve recommendations |

---

## 🏗️ Architecture

```mermaid
graph LR
    subgraph "Data Sources"
        Wearable[⌚ Wearable<br/>Heart Rate, HRV]
        Location[📍 Location<br/>GPS, Context]
        Behavior[🎵 Behavior<br/>Skips, Volume]
    end
    
    subgraph "Confluent Kafka"
        Topic1[biometric-signals]
        Topic2[location-context]
        Topic3[behavior-signals]
    end
    
    subgraph "Google Cloud"
        Gemini[🧠 Gemini Pro<br/>Mood Inference]
    end
    
    subgraph "Backend"
        FastAPI[FastAPI Server]
        Recommender[Music Recommender]
        Spotify[Spotify API]
    end
    
    subgraph "Frontend"
        React[React Dashboard]
        WebSocket[WebSocket Client]
    end
    
    Wearable --> Topic1
    Location --> Topic2
    Behavior --> Topic3
    
    Topic1 --> Gemini
    Topic2 --> Gemini
    Topic3 --> Gemini
    
    Gemini --> FastAPI
    FastAPI --> Recommender
    Recommender --> Spotify
    FastAPI --> WebSocket
    WebSocket --> React
    
    style Gemini fill:#ea4335
    style FastAPI fill:#009688
    style React fill:#61dafb
```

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
        │  └──────────────┘ └──────────────┘ └──────────────────────┘ │
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              MOOD INFERENCE ENGINE (Google Gemini Pro)       │
        │  • Multi-signal fusion from streaming data                  │
        │  • Real-time mood classification                            │
        │  • Energy & valence prediction                              │
        │  • Context-aware BPM recommendations                        │
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              MUSIC RECOMMENDATION ENGINE                     │
        │  • Mood-to-audio-features mapping                           │
        │  • BPM, Energy, Valence matching                            │
        │  • Smooth playlist transitions                              │
        │  • Spotify API integration                                  │
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              REAL-TIME DASHBOARD (React + WebSocket)         │
        │  📊 Live biometrics   │  🎭 Current mood   │  🎵 Now playing │
        │  📈 Mood timeline     │  💓 Heart rate     │  🤖 AI DJ Chat  │
        └─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- Docker & Docker Compose (for Kafka)
- Google Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))
- Spotify Developer Account (optional)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/ai-dj-streaming.git
cd ai-dj-streaming

# Install Python dependencies
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Install frontend dependencies
cd frontend && npm install && cd ..

# Copy environment template
cp env.template .env
# Edit .env with your API keys
```

### Running the Application

```bash
# Option 1: With Docker (Kafka enabled)
docker-compose up -d                    # Start Kafka
cd backend && ../venv/bin/python -m api.main  # Start backend
cd frontend && npm run dev              # Start frontend

# Option 2: Simulation mode (no Docker needed)
cd backend && ../venv/bin/python -m api.main  # Start backend
cd frontend && npm run dev              # Start frontend
```

**Access the dashboard at: http://localhost:3000**

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```bash
# ===========================================
# GOOGLE CLOUD / GEMINI AI (Required for AI)
# ===========================================
GEMINI_API_KEY=your-gemini-api-key

# Optional: For Vertex AI deployment
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_REGION=us-central1

# ===========================================
# SPOTIFY API (Optional - for real tracks)
# ===========================================
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret

# ===========================================
# KAFKA / CONFLUENT (Optional - for streaming)
# ===========================================
KAFKA_BOOTSTRAP_SERVERS=localhost:9092

# For Confluent Cloud:
# KAFKA_BOOTSTRAP_SERVERS=pkc-xxxxx.region.provider.confluent.cloud:9092
# KAFKA_SECURITY_PROTOCOL=SASL_SSL
# KAFKA_SASL_MECHANISM=PLAIN
# KAFKA_SASL_USERNAME=your-api-key
# KAFKA_SASL_PASSWORD=your-api-secret

# ===========================================
# APPLICATION SETTINGS
# ===========================================
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
SIMULATION_MODE=true  # Set to false when Kafka is running

# ===========================================
# FRONTEND
# ===========================================
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
```

### Configuration Options

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes* | - | Google Gemini API key for mood inference |
| `SPOTIFY_CLIENT_ID` | No | - | Spotify app client ID for real tracks |
| `SPOTIFY_CLIENT_SECRET` | No | - | Spotify app client secret |
| `KAFKA_BOOTSTRAP_SERVERS` | No | localhost:9092 | Kafka broker address |
| `SIMULATION_MODE` | No | true | Enable demo simulation without Kafka |
| `DEBUG` | No | true | Enable debug mode |

*Without Gemini API key, the app uses rule-based mood inference

---

## 🔐 API Authentication

The API uses session-based authentication for the demo. For production, implement JWT:

```bash
# Health check (no auth required)
curl http://localhost:8000/health

# Get current mood
curl http://localhost:8000/mood

# Set activity
curl -X POST http://localhost:8000/activity \
  -H "Content-Type: application/json" \
  -d '{"activity": "workout"}'
```

---

## 📡 API Endpoints

### Health & Status

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info and status |
| GET | `/health` | Health check |

### Mood & Biometrics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/mood` | Get current inferred mood |
| POST | `/mood` | Override mood manually |
| POST | `/biometric` | Submit biometric data |
| POST | `/activity` | Set user activity |
| POST | `/location` | Set user location |

### Playback Control

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/playlist` | Get current playlist |
| GET | `/playback/state` | Get playback state |
| POST | `/playback/play` | Resume playback |
| POST | `/playback/pause` | Pause playback |
| POST | `/playback/next` | Skip to next track |
| POST | `/playback/previous` | Go to previous track |

### Track Feedback

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/track/feedback` | Like or dislike a track |

### WebSocket

| Endpoint | Description |
|----------|-------------|
| `ws://localhost:8000/ws` | Real-time updates (biometrics, mood, playlist) |

---

## 🎭 Mood Detection

The AI analyzes multiple signals to infer mood:

| Signal | Weight | Description |
|--------|--------|-------------|
| Heart Rate | High | BPM indicates energy level |
| HRV | Medium | Heart rate variability indicates stress |
| Activity | High | Workout, resting, walking, etc. |
| Location | Medium | Gym, home, office, commute |
| Skip Rate | Low | Frustration indicator |
| Time of Day | Low | Morning energy vs evening calm |

### Mood States

| Mood | Energy | Valence | BPM Range |
|------|--------|---------|-----------|
| Energetic | 0.9 | 0.8 | 120-150 |
| Happy | 0.75 | 0.9 | 100-130 |
| Focused | 0.5 | 0.5 | 80-110 |
| Calm | 0.3 | 0.6 | 60-90 |
| Romantic | 0.4 | 0.7 | 70-100 |
| Nostalgic | 0.4 | 0.6 | 70-100 |
| Stressed | 0.7 | 0.3 | 90-120 |
| Relaxed | 0.25 | 0.7 | 60-80 |

---

## 🚢 Deployment

### Deployment Architecture

```mermaid
graph LR
    subgraph "User Devices"
        Browser[Web Browser]
        Mobile[Mobile Browser]
    end
    
    subgraph "Vercel"
        Frontend[React Frontend]
    end
    
    subgraph "Google Cloud Run"
        Backend[FastAPI Backend]
    end
    
    subgraph "Confluent Cloud"
        Kafka[Kafka Cluster]
    end
    
    subgraph "External APIs"
        Gemini[Google Gemini Pro]
        Spotify[Spotify API]
    end
    
    Browser --> Frontend
    Mobile --> Frontend
    Frontend -->|REST/WS| Backend
    Backend --> Kafka
    Backend --> Gemini
    Backend --> Spotify
    
    style Frontend fill:#61dafb
    style Backend fill:#009688
    style Kafka fill:#0052cc
    style Gemini fill:#ea4335
```

### Google Cloud Run (Backend)

```bash
# Build and deploy
gcloud run deploy ai-dj-backend \
  --source ./backend \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "GEMINI_API_KEY=$GEMINI_API_KEY"
```

### Vercel (Frontend)

```bash
# Deploy frontend
cd frontend
npx vercel --prod

# Set environment variables in Vercel dashboard:
# VITE_API_URL=https://your-backend-url.run.app
# VITE_WS_URL=wss://your-backend-url.run.app/ws
```

### Docker (Self-Hosted)

```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### Environment-Specific Configuration

| Environment | Database | Kafka | Debug |
|-------------|----------|-------|-------|
| Development | In-memory | Docker | Yes |
| Production | Redis | Confluent Cloud | No |

---

## 📁 Project Structure

```
ai-dj-streaming/
├── backend/
│   ├── api/
│   │   └── main.py              # FastAPI server, WebSocket, REST endpoints
│   ├── producers/
│   │   ├── biometric_producer.py  # Heart rate, HRV simulation
│   │   ├── location_producer.py   # Location context
│   │   └── behavior_producer.py   # User behavior events
│   ├── consumers/
│   │   └── mood_consumer.py     # Kafka consumer for mood updates
│   ├── services/
│   │   ├── mood_engine.py       # Gemini AI mood inference
│   │   ├── music_recommender.py # Track recommendation engine
│   │   └── spotify_service.py   # Spotify API integration
│   └── config.py                # Configuration management
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioPlayer.tsx      # Audio playback + visualizer
│   │   │   ├── HeartRateMonitor.tsx # Biometric display
│   │   │   ├── MoodDisplay.tsx      # Current mood visualization
│   │   │   ├── NowPlaying.tsx       # Current track display
│   │   │   ├── Playlist.tsx         # Upcoming tracks
│   │   │   ├── ActivityControl.tsx  # Activity simulation
│   │   │   ├── LocationControl.tsx  # Location selection
│   │   │   ├── MoodTimeline.tsx     # Mood history chart
│   │   │   ├── DJAssistant.tsx      # AI chat panel
│   │   │   ├── PartyMode.tsx        # Fun visual effects
│   │   │   ├── QuickMoodSelector.tsx # Quick mood override
│   │   │   ├── KeyboardShortcuts.tsx # Keyboard controls
│   │   │   ├── ListeningStats.tsx   # Session statistics
│   │   │   └── AmbientBackground.tsx # Dynamic background
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts  # WebSocket connection hook
│   │   ├── App.tsx              # Main application component
│   │   ├── main.tsx             # Application entry point
│   │   └── index.css            # Global styles
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   └── package.json
├── docker-compose.yml           # Kafka, Zookeeper, Redis, Kafka-UI
├── requirements.txt             # Python dependencies
├── env.template                 # Environment variables template
├── run.sh                       # One-command startup script
├── LICENSE                      # MIT License
└── README.md                    # This file
```

---

## 🛠️ Development

### Run Tests

```bash
# Backend tests
cd backend && pytest tests/

# Frontend tests
cd frontend && npm test
```

### Code Quality

```bash
# Python linting
pip install flake8 black
flake8 backend/
black backend/

# TypeScript linting
cd frontend && npm run lint
```

### Database/State Management

```bash
# Clear simulation state (restart backend)
# The app uses in-memory state for demo purposes

# View Kafka topics (when running Docker)
docker exec -it kafka kafka-topics --list --bootstrap-server localhost:9092

# View Kafka messages
docker exec -it kafka kafka-console-consumer \
  --topic biometric-signals \
  --from-beginning \
  --bootstrap-server localhost:9092
```

---

## 🔧 Troubleshooting

### Common Issues

**Backend won't start**
```bash
# Check if port is in use
lsof -ti:8000 | xargs kill -9

# Ensure dependencies are installed
pip install -r requirements.txt

# Check Python version (requires 3.9+)
python --version
```

**Frontend can't connect to backend**
- Verify backend is running on port 8000
- Check CORS settings in `backend/api/main.py`
- Ensure WebSocket URL is correct in frontend

**Kafka connection errors**
- These are normal if Docker isn't running
- The app works in simulation mode without Kafka
- To enable Kafka: `docker-compose up -d`

**Gemini API not working**
- Verify `GEMINI_API_KEY` in `.env`
- App falls back to rule-based inference if API fails
- Check API quota at [Google AI Studio](https://makersuite.google.com/)

**Spotify not showing real tracks**
- Spotify integration is optional
- Without it, the app uses a built-in track database
- To enable: Add `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` to `.env`

**Music not playing**
- Browser autoplay policies may block audio
- Click the play button to start playback
- Some tracks may not have preview URLs (Spotify limitation)

### Debug Mode

Enable verbose logging:

```bash
# Backend
DEBUG=true python -m api.main

# Frontend
VITE_DEBUG=true npm run dev
```

---

## 🎮 Demo Guide

### 1. Simulate Activities
Click activity buttons and observe:
- Heart rate changes automatically
- Mood updates in real-time
- Playlist adapts to your state

### 2. Quick Mood Override
Select a mood directly for instant playlist changes (persists for 2 minutes).

### 3. Party Mode 🎉
Press `P` or click the Party button for confetti and disco lights!

### 4. AI DJ Chat
Click the 🤖 button to see why the AI picked each song.

### 5. Keyboard Shortcuts
| Key | Action |
|-----|--------|
| Space | Play/Pause |
| → | Next track |
| ← | Previous track |
| P | Party mode |
| ? | Show shortcuts |

---

## 📊 Tech Stack

| Layer | Technology |
|-------|------------|
| **Data Streaming** | Apache Kafka (Confluent) |
| **AI/ML** | Google Gemini Pro |
| **Backend** | FastAPI + Python 3.9+ |
| **Frontend** | React 18 + TypeScript + Tailwind CSS |
| **Real-time** | WebSockets |
| **Music Data** | Spotify Web API |
| **Visualization** | Framer Motion + Recharts |
| **Container** | Docker + Docker Compose |

---

## 🏆 Hackathon Submission

**Challenge:** Confluent + Google Cloud

**What we built:** A real-time AI music streaming application that:

1. **Streams** biometric data through Confluent Kafka
2. **Processes** signals with Google Gemini Pro for mood inference
3. **Generates** dynamic, mood-adaptive playlists in real-time
4. **Delivers** a beautiful, interactive dashboard experience

**Real-world problem solved:** Music apps don't adapt to how you actually feel. We solve this by using real-time physiological data to create truly personalized listening experiences.

---

## 🙏 Acknowledgments

- [Confluent](https://www.confluent.io/) - Apache Kafka platform
- [Google Cloud](https://cloud.google.com/) - Gemini Pro AI
- [Spotify](https://developer.spotify.com/) - Music data API
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [React](https://reactjs.org/) - Frontend framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Framer Motion](https://www.framer.com/motion/) - Animations

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details.

---

**Made with ❤️ for the Confluent + Google Cloud Hackathon**
