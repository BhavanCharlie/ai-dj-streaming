# 🚀 Getting Started with AI DJ

This guide will help you get AI DJ running locally in under 5 minutes.

## Prerequisites

- **Python 3.9+** - [Download](https://python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Docker** (optional) - [Download](https://docker.com/get-started)

## Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-dj-streaming.git
cd ai-dj-streaming
```

## Step 2: Set Up Environment

```bash
# Copy the environment template
cp env.template .env
```

Edit `.env` and add your API keys:

```bash
# Required for AI mood detection
GEMINI_API_KEY=your-gemini-api-key

# Optional: For real Spotify tracks
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
```

### Getting API Keys

**Google Gemini (Required for AI features):**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy and paste into `.env`

**Spotify (Optional):**
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Copy Client ID and Client Secret to `.env`

## Step 3: Install Dependencies

### Backend (Python)

```bash
# Create virtual environment
python -m venv venv

# Activate it
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt
```

### Frontend (Node.js)

```bash
cd frontend
npm install
cd ..
```

## Step 4: Start the Application

### Option A: Quick Start (Simulation Mode)

No Docker needed! The app runs with simulated data.

**Terminal 1 - Backend:**
```bash
cd backend
../venv/bin/python -m api.main
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Option B: Full Mode (With Kafka)

```bash
# Start Kafka and Redis
docker-compose up -d

# Wait 30 seconds for Kafka to initialize
sleep 30

# Start backend (Terminal 1)
cd backend && ../venv/bin/python -m api.main

# Start frontend (Terminal 2)
cd frontend && npm run dev
```

## Step 5: Open the Dashboard

🌐 **http://localhost:3000**

You should see:
- Heart rate monitor on the left
- Now Playing in the center
- Playlist on the right
- Mood display below

## Quick Demo

1. **Change Activity**: Click "Workout" → Watch heart rate increase → Mood changes to "Energetic" → Playlist updates with high-energy tracks

2. **Manual Heart Rate**: Use the slider to simulate different heart rates

3. **Party Mode**: Press `P` on your keyboard for confetti! 🎉

4. **AI DJ Chat**: Click the 🤖 button to see why songs were chosen

## Troubleshooting

### Backend won't start?

```bash
# Make sure you're in the right directory
cd backend

# Check Python version
python --version  # Should be 3.9+

# Reinstall dependencies
pip install -r requirements.txt
```

### Frontend shows "Disconnected"?

- Make sure backend is running on port 8000
- Check terminal for errors
- Try refreshing the page

### No music playing?

- Click the play button (browsers block autoplay)
- Some tracks may not have preview URLs

### Kafka errors in logs?

- These are normal if Docker isn't running
- The app works fine in simulation mode

## Next Steps

- 📖 Read the full [README.md](README.md) for detailed documentation
- 🎮 Explore all features in the dashboard
- 🔧 Customize the mood detection in `backend/services/mood_engine.py`
- 🎨 Modify the UI in `frontend/src/components/`

## Need Help?

- Check the [Troubleshooting](#troubleshooting) section
- Open an issue on GitHub
- Review the API docs at http://localhost:8000/docs

---

**Happy DJing! 🎵**

