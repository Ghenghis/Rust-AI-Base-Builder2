#!/bin/bash
# Complete Docker Launch Script for Rust Base Builder
# Production-ready with all services

set -e

echo "=============================================================="
echo "RUST BASE BUILDER - DOCKER PRODUCTION LAUNCH"
echo "=============================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check prerequisites
echo "Checking prerequisites..."
echo ""

if ! command_exists docker; then
    print_error "Docker is not installed"
    echo "Please install Docker from https://docs.docker.com/get-docker/"
    exit 1
else
    print_status "Docker is installed: $(docker --version)"
fi

if ! command_exists docker-compose; then
    if ! command_exists "docker compose"; then
        print_error "Docker Compose is not installed"
        echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
        exit 1
    else
        # Use docker compose (v2) syntax
        COMPOSE_CMD="docker compose"
        print_status "Docker Compose v2 is installed"
    fi
else
    COMPOSE_CMD="docker-compose"
    print_status "Docker Compose is installed: $(docker-compose --version)"
fi

# Check if Docker daemon is running
if ! docker info >/dev/null 2>&1; then
    print_error "Docker daemon is not running"
    echo "Please start Docker Desktop or Docker service"
    exit 1
else
    print_status "Docker daemon is running"
fi

echo ""
echo "=============================================================="
echo "PHASE 1: Environment Setup"
echo "=============================================================="
echo ""

# Create necessary directories
print_status "Creating directories..."
mkdir -p docker/{nginx,frontend,websocket,ml,monitoring,redis,postgres}
mkdir -p docker/monitoring/{grafana/dashboards,grafana/datasources}
mkdir -p trained_models
mkdir -p training_data
mkdir -p logs/{websocket,ml,training}

# Check for .env file
if [ ! -f .env ]; then
    print_warning ".env file not found, creating with defaults..."
    cat > .env <<EOF
# Database
POSTGRES_PASSWORD=secure_password_change_me
POSTGRES_USER=rust_admin
POSTGRES_DB=rust_builder

# Redis
REDIS_PASSWORD=redis_password_change_me

# Grafana
GRAFANA_USER=admin
GRAFANA_PASSWORD=admin

# MinIO
MINIO_USER=minioadmin
MINIO_PASSWORD=minioadmin

# ML Settings
TRAINING_EPOCHS=100
BATCH_SIZE=64
LEARNING_RATE=0.001

# WebSocket Settings
MAX_CONNECTIONS=1000
HEARTBEAT_INTERVAL=30
EOF
    print_status ".env file created"
else
    print_status ".env file exists"
fi

echo ""
echo "=============================================================="
echo "PHASE 2: ML Model Training"
echo "=============================================================="
echo ""

# Check if models exist
if [ -d "trained_models" ] && [ "$(ls -A trained_models)" ]; then
    print_status "Trained models found"
    echo "To retrain models, delete the trained_models directory"
else
    print_warning "No trained models found"
    echo "Training ML models (this may take a few minutes)..."
    
    # Run training in Docker
    $COMPOSE_CMD run --rm ml-trainer || {
        print_warning "Model training failed, will use algorithmic fallbacks"
    }
fi

echo ""
echo "=============================================================="
echo "PHASE 3: Building Docker Images"
echo "=============================================================="
echo ""

# Build all images
print_status "Building Docker images..."
$COMPOSE_CMD build --parallel || {
    print_error "Failed to build Docker images"
    exit 1
}

echo ""
echo "=============================================================="
echo "PHASE 4: Starting Services"
echo "=============================================================="
echo ""

# Start core services first
print_status "Starting core services..."
$COMPOSE_CMD up -d redis postgres

# Wait for databases to be ready
echo "Waiting for databases to initialize..."
sleep 10

# Start ML services
print_status "Starting ML services..."
$COMPOSE_CMD up -d ml-api

# Wait for ML API to be ready
echo "Waiting for ML API to initialize..."
sleep 10

# Start application services
print_status "Starting application services..."
$COMPOSE_CMD up -d websocket-server frontend

# Start monitoring services
print_status "Starting monitoring services..."
$COMPOSE_CMD up -d prometheus grafana loki promtail

# Start reverse proxy
print_status "Starting Nginx reverse proxy..."
$COMPOSE_CMD up -d nginx

echo ""
echo "=============================================================="
echo "PHASE 5: Health Checks"
echo "=============================================================="
echo ""

# Function to check service health
check_health() {
    local service=$1
    local url=$2
    local max_attempts=30
    local attempt=1
    
    echo -n "Checking $service..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -sf "$url" >/dev/null 2>&1; then
            print_status "$service is healthy"
            return 0
        fi
        echo -n "."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    print_error "$service health check failed"
    return 1
}

# Check all services
check_health "Frontend" "http://localhost:80/health"
check_health "WebSocket" "ws://localhost:8765"
check_health "ML API" "http://localhost:8000/health"
check_health "Prometheus" "http://localhost:9090/-/healthy"
check_health "Grafana" "http://localhost:3001/api/health"

echo ""
echo "=============================================================="
echo "PHASE 6: Service Status"
echo "=============================================================="
echo ""

# Show running containers
print_status "Running containers:"
$COMPOSE_CMD ps

echo ""
echo "=============================================================="
echo "🎉 DEPLOYMENT COMPLETE!"
echo "=============================================================="
echo ""
echo "Services are available at:"
echo ""
echo "  📱 Frontend:        http://localhost"
echo "  🔌 WebSocket:       ws://localhost:8765"
echo "  🤖 ML API:          http://localhost:8000"
echo "  📊 Grafana:         http://localhost:3001 (admin/admin)"
echo "  📈 Prometheus:      http://localhost:9090"
echo "  💾 MinIO Console:   http://localhost:9001"
echo ""
echo "Useful commands:"
echo ""
echo "  View logs:         $COMPOSE_CMD logs -f [service]"
echo "  Stop all:          $COMPOSE_CMD down"
echo "  Restart service:   $COMPOSE_CMD restart [service]"
echo "  Scale service:     $COMPOSE_CMD up -d --scale ml-api=3"
echo "  View metrics:      curl http://localhost:8000/metrics"
echo ""
echo "=============================================================="