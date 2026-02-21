# Varitas Labs Backend - Quick Start Guide

## 🚀 Quick Setup (5 Minutes)

### Option 1: Docker (Recommended)

```bash
# 1. Clone and navigate
cd varitas-labs-backend

# 2. Start all services with Docker
docker-compose up -d

# 3. Check health
curl http://localhost:3000/health
curl http://localhost:3001/health
```

Done! All services are running:
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001
- Exam Service: http://localhost:3002
- File Service: http://localhost:3003
- Submission Service: http://localhost:3004
- Monitoring Service: http://localhost:3005

### Option 2: Local Development

```bash
# 1. Install dependencies for all services
npm run install:all

# 2. Set up environment variables
cp services/api-gateway/.env.example services/api-gateway/.env
cp services/auth-service/.env.example services/auth-service/.env
# Repeat for all services or use the setup script:
chmod +x scripts/setup-env.sh
./scripts/setup-env.sh

# 3. Start databases
docker-compose up -d postgres redis mongodb

# 4. Initialize database
psql -U varitas_admin -h localhost -d varitas_db -f scripts/init-db.sql
# Password: varitas_secure_2024

# 5. Start all services in development mode
# Option A: All at once (requires 'concurrently' package)
npm install -g concurrently
npm run dev:all

# Option B: Individual terminals
# Terminal 1:
npm run dev:gateway

# Terminal 2:
npm run dev:auth

# Terminal 3:
npm run dev:exam

# Terminal 4:
npm run dev:file

# Terminal 5:
npm run dev:submission

# Terminal 6:
npm run dev:monitoring
```

## 📝 Testing the API

### 1. Register a Professor

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "prof@university.edu",
    "password": "SecurePass123!",
    "fullName": "Dr. John Smith",
    "role": "professor",
    "university": "MIT",
    "department": "Computer Science"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "prof@university.edu",
    "password": "SecurePass123!"
  }'
```

Save the token from the response!

### 3. Create an Exam

```bash
curl -X POST http://localhost:3000/api/exams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Spring Boot Midterm Exam",
    "description": "Build a REST API with Spring Boot",
    "startTime": "2025-02-01T10:00:00Z",
    "endTime": "2025-02-01T12:00:00Z",
    "durationMinutes": 120,
    "maxStudents": 50
  }'
```

### 4. Register a Student

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@university.edu",
    "password": "StudentPass123!",
    "fullName": "Jane Doe",
    "role": "student",
    "university": "MIT",
    "department": "Computer Science",
    "studentId": "S12345"
  }'
```

### 5. Join Exam

```bash
curl -X POST http://localhost:3000/api/exams/join \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_TOKEN_HERE" \
  -d '{
    "examCode": "EXAM_CODE_FROM_STEP_3"
  }'
```

## 🔧 Development Commands

```bash
# Install dependencies
npm run install:all

# Development mode (hot reload)
npm run dev:gateway
npm run dev:auth
npm run dev:exam
npm run dev:file
npm run dev:submission
npm run dev:monitoring

# Build for production
npm run build:all

# Run tests
npm run test:all

# Lint code
npm run lint:all

# Docker commands
docker-compose up -d          # Start all services
docker-compose down           # Stop all services
docker-compose logs -f        # View logs
docker-compose ps             # Check status
docker-compose build          # Rebuild images
```

## 📊 Database Access

### PostgreSQL

```bash
# Using Docker
docker exec -it varitas-postgres psql -U varitas_admin -d varitas_db

# Using local psql
psql -U varitas_admin -h localhost -d varitas_db
# Password: varitas_secure_2024
```

### MongoDB

```bash
# Using Docker
docker exec -it varitas-mongodb mongosh -u varitas_admin -p varitas_secure_2024

# Using local mongosh
mongosh mongodb://varitas_admin:varitas_secure_2024@localhost:27017
```

### Redis

```bash
# Using Docker
docker exec -it varitas-redis redis-cli

# Using local redis-cli
redis-cli -h localhost -p 6379
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different ports in .env files
PORT=4000
```

### Database Connection Issues

```bash
# Check if databases are running
docker-compose ps

# Restart databases
docker-compose restart postgres mongodb redis

# View database logs
docker-compose logs postgres
```

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Permission Denied

```bash
# Make scripts executable
chmod +x scripts/*.sh

# Fix file permissions
sudo chown -R $USER:$USER .
```

## 📁 Project Structure

```
varitas-labs-backend/
├── services/              # Microservices
│   ├── api-gateway/      # Port 3000
│   ├── auth-service/     # Port 3001
│   ├── exam-service/     # Port 3002
│   ├── file-service/     # Port 3003
│   ├── submission-service/  # Port 3004
│   └── monitoring-service/  # Port 3005
├── shared/               # Shared code
├── scripts/              # Setup scripts
├── docker-compose.yml    # Docker config
└── package.json          # Root config
```

## 🔑 Default Credentials

**Admin User (After DB init):**
- Email: admin@varitaslabs.com
- Password: Admin@123

**Database:**
- PostgreSQL User: varitas_admin
- PostgreSQL Password: varitas_secure_2024
- MongoDB User: varitas_admin
- MongoDB Password: varitas_secure_2024

⚠️ **IMPORTANT:** Change these in production!

## 📚 Next Steps

1. ✅ Backend is running
2. 📱 Set up Electron desktop app
3. 🎨 Integrate Monaco Editor
4. 🔒 Implement anti-cheating features
5. 📊 Add monitoring dashboard
6. ☸️ Deploy with Kubernetes

## 🆘 Need Help?

- Check logs: `docker-compose logs -f service-name`
- Health check: `curl http://localhost:PORT/health`
- View database: Connect to PostgreSQL/MongoDB
- Read docs: See README.md and PROJECT_STRUCTURE.md

## 🎯 What's Next?

Now that your backend is running, you should:

1. **Test all endpoints** using Postman or curl
2. **Create sample data** using the seed script
3. **Start building the Electron app** that connects to this backend
4. **Implement Monaco Editor** for code editing
5. **Add WebSocket** for real-time monitoring

Happy coding! 🚀
