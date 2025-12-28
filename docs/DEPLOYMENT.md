# 🚀 Deployment Guide

This guide covers deploying AI DJ to production environments.

## Deployment Options

| Platform | Component | Cost | Setup Time |
|----------|-----------|------|------------|
| Google Cloud Run | Backend | Pay-per-use | 10 min |
| Vercel | Frontend | Free tier | 5 min |
| Confluent Cloud | Kafka | Free tier (100GB) | 15 min |
| Render | Backend | Free tier | 10 min |

---

## Option 1: Google Cloud Run (Recommended)

Best for the Confluent + Google Cloud hackathon.

### Prerequisites

- Google Cloud account with billing enabled
- `gcloud` CLI installed and authenticated

### Deploy Backend

```bash
# Navigate to backend
cd backend

# Create Dockerfile (if not exists)
cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 8080

# Run the application
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8080"]
EOF

# Deploy to Cloud Run
gcloud run deploy ai-dj-backend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "GEMINI_API_KEY=$GEMINI_API_KEY,SIMULATION_MODE=true" \
  --memory 1Gi \
  --cpu 1
```

Note the URL (e.g., `https://ai-dj-backend-xxxxx-uc.a.run.app`)

### Deploy Frontend to Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Set environment variable
echo "VITE_API_URL=https://ai-dj-backend-xxxxx-uc.a.run.app" > .env.production

# Deploy
vercel --prod
```

---

## Option 2: Vercel + Render

Cost-effective for demos.

### Deploy Backend to Render

1. Go to [render.com](https://render.com)
2. Create a new **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn api.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `GEMINI_API_KEY`
   - `SIMULATION_MODE=true`

### Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
4. Add environment variables:
   - `VITE_API_URL=https://your-render-url.onrender.com`

---

## Option 3: Docker Compose (Self-Hosted)

For running on your own server.

### docker-compose.prod.yml

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - KAFKA_BOOTSTRAP_SERVERS=kafka:9092
      - SIMULATION_MODE=false
    depends_on:
      - kafka
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://localhost:8000

  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

### Deploy

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## Confluent Cloud Setup

For production Kafka streaming.

### 1. Create Confluent Cloud Account

1. Go to [confluent.cloud](https://confluent.cloud)
2. Sign up (free $400 credit available)
3. Create a new environment

### 2. Create Kafka Cluster

1. Create a **Basic** cluster (sufficient for demo)
2. Choose your cloud provider (GCP recommended for this hackathon)
3. Note the **Bootstrap server** URL

### 3. Create API Keys

1. Go to **API Keys** → **Create Key**
2. Choose **Global access** for demo
3. Save the Key and Secret

### 4. Create Topics

Create these topics with default settings:
- `biometric-signals`
- `location-context`
- `behavior-signals`
- `mood-updates`

### 5. Update Environment Variables

```bash
KAFKA_BOOTSTRAP_SERVERS=pkc-xxxxx.us-central1.gcp.confluent.cloud:9092
KAFKA_SECURITY_PROTOCOL=SASL_SSL
KAFKA_SASL_MECHANISM=PLAIN
KAFKA_SASL_USERNAME=your-api-key
KAFKA_SASL_PASSWORD=your-api-secret
SIMULATION_MODE=false
```

---

## Environment Variables Reference

### Required for Production

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key |
| `VITE_API_URL` | Backend URL (for frontend) |

### Optional

| Variable | Description |
|----------|-------------|
| `SPOTIFY_CLIENT_ID` | Spotify app client ID |
| `SPOTIFY_CLIENT_SECRET` | Spotify app secret |
| `KAFKA_BOOTSTRAP_SERVERS` | Kafka broker(s) |
| `SIMULATION_MODE` | Set to `false` for Kafka |

---

## Health Checks

### Backend

```bash
curl https://your-backend-url/health
# Expected: {"status": "healthy", "timestamp": "..."}
```

### Frontend

Visit your frontend URL and check:
- Dashboard loads
- "Live" indicator shows connected
- Activities can be changed

---

## Monitoring

### Google Cloud

- Use Cloud Logging for backend logs
- Set up Cloud Monitoring alerts

### Render

- View logs in Render dashboard
- Set up health check endpoint: `/health`

### Vercel

- View deployments in Vercel dashboard
- Check function logs for errors

---

## Troubleshooting Production Issues

### CORS Errors

Add your frontend domain to CORS:

```python
# backend/api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### WebSocket Not Connecting

- Ensure WebSocket URL uses `wss://` for HTTPS
- Check if your platform supports WebSockets

### Cold Start Delays

- Google Cloud Run: Set minimum instances to 1
- Render: Upgrade to paid plan for always-on

---

## Cost Estimates

| Service | Free Tier | Paid |
|---------|-----------|------|
| Google Cloud Run | 2M requests/month | $0.00002/request |
| Vercel | 100GB bandwidth | $20/month Pro |
| Confluent Cloud | $400 credit | ~$10/month Basic |
| Render | 750 hours/month | $7/month Starter |

---

**Need help? Open an issue on GitHub!**

