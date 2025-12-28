# 🎵 AI DJ: Real-Time Mood-Adaptive Music Streaming

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Confluent](https://img.shields.io/badge/Confluent-Kafka-blue)](https://www.confluent.io/)
[![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Gemini%20AI-red)](https://cloud.google.com/)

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

---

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
- Spotify Developer Account (optional, for real tracks)

### 1. Clone & Configure

```bash
git clone https://github.com/YOUR_USERNAME/ai-dj-streaming.git
cd ai-dj-streaming

# Copy environment template
cp env.template .env

# Add your API keys to .env
# GEMINI_API_KEY=your_key_here
# SPOTIFY_CLIENT_ID=your_id (optional)
# SPOTIFY_CLIENT_SECRET=your_secret (optional)
```

### 2. Install Dependencies

```bash
# Python backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt

# React frontend
cd frontend && npm install && cd ..
```

### 3. Start Kafka (Confluent)

```bash
docker-compose up -d
```

### 4. Run the Application

```bash
# Terminal 1: Backend
cd backend && ../venv/bin/python -m api.main

# Terminal 2: Frontend
cd frontend && npm run dev
```

### 5. Open the Dashboard

🌐 **http://localhost:3000**

---

## 🎮 How to Demo

### 1. Simulate Activities
Click activity buttons (Workout, Walking, Resting) and watch:
- Heart rate changes automatically
- Mood updates in real-time
- Playlist adapts to your state

### 2. Quick Mood Override
Select a mood directly to see instant playlist changes.

### 3. Party Mode 🎉
Press `P` or click the Party button for festive effects!

### 4. AI DJ Chat
Click the 🤖 button to see why the AI picked each song.

### 5. Keyboard Shortcuts
- `Space` - Play/Pause
- `→` - Next track
- `←` - Previous track
- `P` - Party mode
- `?` - Show shortcuts

---

## 🔑 API Keys Setup

### Google Gemini (Required for AI features)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add to `.env`: `GEMINI_API_KEY=your_key`

### Spotify (Optional, for real tracks)

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create an app
3. Add to `.env`:
   ```
   SPOTIFY_CLIENT_ID=your_id
   SPOTIFY_CLIENT_SECRET=your_secret
   ```

---

## 📊 Tech Stack

| Layer | Technology |
|-------|------------|
| **Data Streaming** | Apache Kafka (Confluent) |
| **AI/ML** | Google Gemini Pro |
| **Backend** | FastAPI + Python |
| **Frontend** | React + TypeScript + Tailwind |
| **Real-time** | WebSockets |
| **Music Data** | Spotify Web API |
| **Visualization** | Framer Motion + Recharts |

---

## 📁 Project Structure

```
ai-dj-streaming/
├── backend/
│   ├── api/main.py              # FastAPI server & WebSocket
│   ├── producers/               # Kafka data producers
│   ├── consumers/               # Kafka consumers
│   └── services/
│       ├── mood_engine.py       # Gemini AI integration
│       ├── music_recommender.py # Track recommendations
│       └── spotify_service.py   # Spotify API
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── AudioPlayer.tsx
│       │   ├── DJAssistant.tsx      # AI chat
│       │   ├── PartyMode.tsx        # Fun effects
│       │   ├── QuickMoodSelector.tsx
│       │   ├── KeyboardShortcuts.tsx
│       │   ├── ListeningStats.tsx
│       │   └── ... (10+ components)
│       └── App.tsx
├── docker-compose.yml           # Kafka setup
├── LICENSE                      # MIT License
└── README.md
```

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

## 📄 License

MIT License - See [LICENSE](LICENSE) file

---

**Made with ❤️ for the Confluent + Google Cloud Hackathon**
