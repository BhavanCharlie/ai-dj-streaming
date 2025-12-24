#!/bin/bash

# ===========================================
# AI DJ Streaming - Unified Run Script
# ===========================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Banner
echo -e "${PURPLE}"
echo "  ╔═══════════════════════════════════════════════════════════╗"
echo "  ║                    🎵 AI DJ Streaming 🎵                  ║"
echo "  ║            Mood-Adaptive Music Recommendations            ║"
echo "  ╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check for required tools
check_requirements() {
    echo -e "${CYAN}🔍 Checking requirements...${NC}"
    
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
        exit 1
    fi
    
    if ! command -v python3 &> /dev/null; then
        echo -e "${RED}❌ Python3 is not installed. Please install Python 3.9+ first.${NC}"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm is not installed. Please install Node.js 18+ first.${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ All requirements met!${NC}"
}

# Start Docker services (Kafka, Redis)
start_docker() {
    echo -e "\n${CYAN}🐳 Starting Docker services (Kafka, Redis)...${NC}"
    docker-compose up -d
    
    echo -e "${YELLOW}⏳ Waiting for Kafka to be ready...${NC}"
    sleep 10
    
    echo -e "${GREEN}✅ Docker services running!${NC}"
    echo -e "   - Kafka: localhost:9092"
    echo -e "   - Kafka UI: http://localhost:8080"
    echo -e "   - Redis: localhost:6379"
}

# Install backend dependencies
setup_backend() {
    echo -e "\n${CYAN}🐍 Setting up Python backend...${NC}"
    
    cd backend
    
    if [ ! -d "venv" ]; then
        echo "Creating virtual environment..."
        python3 -m venv venv
    fi
    
    source venv/bin/activate
    pip install -q -r ../requirements.txt
    
    cd ..
    echo -e "${GREEN}✅ Backend ready!${NC}"
}

# Install frontend dependencies
setup_frontend() {
    echo -e "\n${CYAN}⚛️  Setting up React frontend...${NC}"
    
    cd frontend
    npm install --silent
    cd ..
    
    echo -e "${GREEN}✅ Frontend ready!${NC}"
}

# Start the API server
start_api() {
    echo -e "\n${CYAN}🚀 Starting API server...${NC}"
    
    cd backend
    source venv/bin/activate
    python -m api.main &
    API_PID=$!
    cd ..
    
    echo -e "${GREEN}✅ API server running at http://localhost:8000${NC}"
    echo $API_PID
}

# Start the frontend
start_frontend() {
    echo -e "\n${CYAN}🎨 Starting frontend...${NC}"
    
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    sleep 3
    echo -e "${GREEN}✅ Frontend running at http://localhost:5173${NC}"
    echo $FRONTEND_PID
}

# Stop all services
stop_all() {
    echo -e "\n${YELLOW}🛑 Stopping all services...${NC}"
    
    # Kill background processes
    pkill -f "python -m api.main" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    
    # Stop Docker
    docker-compose down 2>/dev/null || true
    
    echo -e "${GREEN}✅ All services stopped.${NC}"
}

# Main execution
case "${1:-start}" in
    start)
        check_requirements
        start_docker
        setup_backend
        setup_frontend
        
        echo -e "\n${PURPLE}════════════════════════════════════════════════════════════${NC}"
        echo -e "${GREEN}🎉 All services are starting up!${NC}"
        echo -e "${PURPLE}════════════════════════════════════════════════════════════${NC}"
        
        # Start services in background
        cd backend
        if [ -d "venv" ]; then
            source venv/bin/activate
        fi
        cd ..
        
        echo -e "\n${CYAN}Starting API server and frontend...${NC}"
        echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}\n"
        
        # Run API in background
        (cd backend && source venv/bin/activate && python -m api.main) &
        sleep 2
        
        # Run frontend in foreground
        (cd frontend && npm run dev)
        ;;
        
    stop)
        stop_all
        ;;
        
    docker)
        start_docker
        ;;
        
    api)
        cd backend
        source venv/bin/activate
        python -m api.main
        ;;
        
    frontend)
        cd frontend
        npm run dev
        ;;
        
    install)
        check_requirements
        setup_backend
        setup_frontend
        echo -e "\n${GREEN}✅ Installation complete! Run './run.sh start' to begin.${NC}"
        ;;
        
    *)
        echo "Usage: $0 {start|stop|docker|api|frontend|install}"
        echo ""
        echo "Commands:"
        echo "  start     - Start all services (Docker + API + Frontend)"
        echo "  stop      - Stop all services"
        echo "  docker    - Start only Docker services (Kafka, Redis)"
        echo "  api       - Start only the API server"
        echo "  frontend  - Start only the frontend"
        echo "  install   - Install dependencies only"
        exit 1
        ;;
esac

