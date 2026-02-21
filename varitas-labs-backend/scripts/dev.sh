#!/bin/bash

# Varitas Labs Backend - Development Runner
# This script starts all microservices in development mode

set -e

echo "🚀 Starting Varitas Labs Backend Services..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

# Check if databases are running
echo -e "${BLUE}Checking databases...${NC}"
if ! docker ps | grep -q varitas-postgres; then
    echo -e "${YELLOW}Starting databases...${NC}"
    docker-compose up -d postgres redis mongodb
    echo -e "${GREEN}✓ Databases started${NC}"
    echo -e "${YELLOW}Waiting for databases to be ready...${NC}"
    sleep 5
else
    echo -e "${GREEN}✓ Databases already running${NC}"
fi

# Check if node_modules exist
check_dependencies() {
    local service=$1
    if [ ! -d "services/$service/node_modules" ]; then
        echo -e "${YELLOW}Installing dependencies for $service...${NC}"
        cd "services/$service" && npm install && cd ../..
    fi
}

echo -e "${BLUE}Checking dependencies...${NC}"
check_dependencies "api-gateway"
check_dependencies "auth-service"
check_dependencies "exam-service"
check_dependencies "file-service"
check_dependencies "submission-service"
check_dependencies "monitoring-service"
echo -e "${GREEN}✓ All dependencies installed${NC}"

# Function to start a service
start_service() {
    local service=$1
    local port=$2
    echo -e "${BLUE}Starting $service on port $port...${NC}"
}

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Varitas Labs Backend - Running Services  ${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "📡 API Gateway:        http://localhost:3000"
echo "🔐 Auth Service:       http://localhost:3001"
echo "📝 Exam Service:       http://localhost:3002"
echo "📁 File Service:       http://localhost:3003"
echo "📤 Submission Service: http://localhost:3004"
echo "📊 Monitoring Service: http://localhost:3005"
echo ""
echo "🗄️  PostgreSQL:        localhost:5432"
echo "📦 Redis:              localhost:6379"
echo "🍃 MongoDB:            localhost:27017"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Install concurrently if not present
if ! command -v concurrently &> /dev/null; then
    echo -e "${YELLOW}Installing concurrently...${NC}"
    npm install -g concurrently
fi

# Run all services concurrently with colors
concurrently --kill-others --names "GATEWAY,AUTH,EXAM,FILE,SUBMIT,MONITOR" \
  --prefix-colors "bgBlue.bold,bgGreen.bold,bgMagenta.bold,bgCyan.bold,bgYellow.bold,bgRed.bold" \
  "cd services/api-gateway && npm run dev" \
  "cd services/auth-service && npm run dev" \
  "cd services/exam-service && npm run dev" \
  "cd services/file-service && npm run dev" \
  "cd services/submission-service && npm run dev" \
  "cd services/monitoring-service && npm run dev"
