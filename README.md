# 🎵 AI DJ: Real-Time Mood-Adaptive Music Streaming

A next-generation AI-powered music streaming system that adapts playlists in real-time based on user physiological signals, behavior patterns, and contextual data.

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
        └─────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌─────────────────────────────────────────────────────────────┐
        │              REAL-TIME DASHBOARD                             │
        │  📊 Live biometrics   │  🎭 Current mood   │  🎵 Now playing │
        │  📈 Mood timeline     │  💓 Heart rate     │  🎚️ BPM sync    │
        └─────────────────────────────────────────────────────────────┘
```

## 🚀 Tech Stack

- **Streaming**: Confluent Kafka (Cloud or local)
- **AI/ML**: Google Cloud Vertex AI, Gemini Pro API
- **Backend**: Python (FastAPI, confluent-kafka)
- **Frontend**: React + TypeScript + Tailwind CSS
- **Real-time**: WebSockets for live dashboard updates
- **Music API**: Spotify Web API (for track metadata)

## 📦 Project Structure

```
ai-dj-streaming/
├── backend/
│   ├── producers/           # Kafka data producers
│   │   ├── biometric_producer.py
│   │   ├── location_producer.py
│   │   └── behavior_producer.py
│   ├── consumers/           # Kafka consumers
│   │   └── mood_consumer.py
│   ├── services/
│   │   ├── mood_engine.py   # AI mood inference
│   │   ├── music_recommender.py
│   │   └── spotify_service.py
│   ├── api/
│   │   └── main.py          # FastAPI server
│   └── config.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── App.tsx
│   └── package.json
├── docker-compose.yml       # Local Kafka setup
├── requirements.txt
└── README.md
```

## 🛠️ Setup

### Prerequisites

- Python 3.9+
- Node.js 18+
- Docker & Docker Compose
- Google Cloud account with Vertex AI enabled
- Spotify Developer account (optional, for real tracks)
- Confluent Cloud account (optional, can use local Kafka)

### 1. Clone and Install Dependencies

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### 2. Set Environment Variables

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Start Kafka (Local Development)

```bash
docker-compose up -d
```

### 4. Run the Application

```bash
# Terminal 1: Start API server
cd backend && python -m api.main

# Terminal 2: Start producers (simulation mode)
cd backend && python -m producers.biometric_producer

# Terminal 3: Start mood consumer
cd backend && python -m consumers.mood_consumer

# Terminal 4: Start frontend
cd frontend && npm run dev
```

## 🎮 Demo Mode

For hackathon demos, the system includes a simulation mode that generates realistic:
- Heart rate patterns (resting, exercise, stress)
- Location transitions (home → gym → commute)
- Listening behavior (skips, volume changes, engagement)

## 🔑 Key Features

1. **Multi-Signal Fusion**: Combines physiological, behavioral, and contextual signals
2. **Real-Time Mood Detection**: Sub-second mood inference using Gemini
3. **Smooth Transitions**: Gradual playlist changes, no jarring switches
4. **Explainable AI**: Shows why certain music was recommended
5. **Adaptive Learning**: Improves with user feedback

## 📊 Metrics Tracked

| Signal | Description | Impact on Music |
|--------|-------------|-----------------|
| Heart Rate | BPM from wearable | Matches track BPM |
| HRV | Heart rate variability | Stress detection |
| Skip Rate | Songs skipped | Dissatisfaction signal |
| Volume Changes | User adjusting volume | Energy level hint |
| Time of Day | Morning/Evening | Energy appropriateness |
| Location | Gym/Home/Commute | Activity-based selection |

## 🏆 Hackathon Demo Tips

1. **Live Heart Rate**: Use a fitness tracker or simulate dramatic changes
2. **Before/After**: Show playlist change when "starting workout"
3. **Mood Timeline**: Display mood transitions over time
4. **AI Explanations**: Show Gemini's reasoning for recommendations

## 📄 License

MIT License - Built for Confluent + Google Cloud Hackathon

