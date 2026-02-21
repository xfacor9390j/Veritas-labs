#!/bin/bash

# Varitas Labs Backend - Environment Setup Script
# This script creates .env files for all microservices

set -e

echo "🔧 Setting up environment files for Varitas Labs Backend..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to create .env file
create_env_file() {
    local service=$1
    local port=$2
    local env_file="services/$service/.env"
    
    echo -e "${BLUE}Creating $env_file...${NC}"
    
    cat > "$env_file" << EOF
# $service Environment Configuration
NODE_ENV=development
PORT=$port

# Database Configuration
DATABASE_URL=postgresql://varitas_admin:varitas_secure_2024@localhost:5432/varitas_db
MONGODB_URL=mongodb://varitas_admin:varitas_secure_2024@localhost:27017/varitas_files?authSource=admin
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=varitas_jwt_secret_change_in_production_2024
JWT_EXPIRY=24h

# Service URLs
AUTH_SERVICE_URL=http://localhost:3001
EXAM_SERVICE_URL=http://localhost:3002
FILE_SERVICE_URL=http://localhost:3003
SUBMISSION_SERVICE_URL=http://localhost:3004
MONITORING_SERVICE_URL=http://localhost:3005

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:8080

# File Upload Configuration
MAX_FILE_SIZE=104857600
UPLOAD_DIR=/app/uploads
SUBMISSION_DIR=/app/submissions

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

    echo -e "${GREEN}✓ Created $env_file${NC}"
}

# Create .env files for all services
create_env_file "api-gateway" "3000"
create_env_file "auth-service" "3001"
create_env_file "exam-service" "3002"
create_env_file "file-service" "3003"
create_env_file "submission-service" "3004"
create_env_file "monitoring-service" "3005"

echo ""
echo -e "${GREEN}✨ All environment files created successfully!${NC}"
echo ""
echo "📝 Next steps:"
echo "1. Review and customize the .env files if needed"
echo "2. Start databases: docker-compose up -d postgres redis mongodb"
echo "3. Initialize database: psql -U varitas_admin -h localhost -d varitas_db -f scripts/init-db.sql"
echo "4. Install dependencies: npm run install:all"
echo "5. Start services: npm run dev:all"
echo ""
echo "⚠️  Remember to change JWT_SECRET and database passwords in production!"
