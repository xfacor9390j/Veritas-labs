# Varitas Labs Backend - Setup Instructions for Mac

## 🚀 Quick Start (Recommended Approach)

Since some services aren't fully implemented yet, let's start with **databases only** in Docker and run the **completed services** (API Gateway + Auth Service) locally.

### Step 1: Start Databases with Docker

```bash
cd varitas-labs-backend

# Use the minimal docker-compose (databases only)
docker-compose -f docker-compose-minimal.yml up -d

# Verify databases are running
docker ps
```

You should see:
- ✅ varitas-postgres (PostgreSQL)
- ✅ varitas-redis (Redis)
- ✅ varitas-mongodb (MongoDB)

### Step 2: Initialize Database

```bash
# Wait for PostgreSQL to be ready (about 10 seconds)
sleep 10

# Initialize the database schema
docker exec -i varitas-postgres psql -U varitas_admin -d varitas_db < scripts/init-db.sql
```

### Step 3: Setup Environment Variables

```bash
chmod +x scripts/setup-env.sh
./scripts/setup-env.sh
```

### Step 4: Install Dependencies

```bash
# Install for API Gateway
cd services/api-gateway
npm install
cd ../..

# Install for Auth Service
cd services/auth-service
npm install
cd ../..
```

### Step 5: Copy TypeScript Config

```bash
# Copy tsconfig to auth-service if not exists
cat > services/auth-service/tsconfig.json << 'TSCONFIG'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "declaration": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
TSCONFIG
```

### Step 6: Start Services

**Terminal 1 - Auth Service:**
```bash
cd services/auth-service
npm run dev
```

**Terminal 2 - API Gateway:**
```bash
cd services/api-gateway
npm run dev
```

### Step 7: Test the API

```bash
# Health check
curl http://localhost:3000/health

# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "professor@university.edu",
    "password": "SecurePass123!",
    "fullName": "Dr. John Smith",
    "role": "professor",
    "university": "MIT",
    "department": "Computer Science"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "professor@university.edu",
    "password": "SecurePass123!"
  }'
```

---

## 🛠️ Development Workflow

### Running Services

You have two completed services ready to run:

1. **API Gateway** (Port 3000) - Routes all requests
2. **Auth Service** (Port 3001) - User authentication

### Check Service Status

```bash
# Check databases
docker ps

# Check API Gateway logs
cd services/api-gateway && npm run dev

# Check Auth Service logs
cd services/auth-service && npm run dev
```

### Database Access

**PostgreSQL:**
```bash
docker exec -it varitas-postgres psql -U varitas_admin -d varitas_db
```

**MongoDB:**
```bash
docker exec -it varitas-mongodb mongosh -u varitas_admin -p varitas_secure_2024
```

**Redis:**
```bash
docker exec -it varitas-redis redis-cli
```

---

## 📋 What's Working vs What Needs Implementation

### ✅ Fully Working
- PostgreSQL database with schema
- Redis cache
- MongoDB
- API Gateway (routing, CORS, rate limiting)
- Auth Service (register, login, profile, password change)

### 🔨 Need Implementation (But Structure is Ready)
- **Exam Service** - Has models, needs controllers/routes
- **File Service** - Needs multer integration
- **Submission Service** - Needs ZIP handling
- **Monitoring Service** - Needs WebSocket

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

### Database Connection Failed
```bash
# Restart databases
docker-compose -f docker-compose-minimal.yml restart

# Check database logs
docker logs varitas-postgres
docker logs varitas-mongodb
docker logs varitas-redis
```

### Module Not Found
```bash
cd services/auth-service
rm -rf node_modules package-lock.json
npm install
```

---

## 📦 Files to Download

I'll create a new ZIP with:
1. ✅ Minimal docker-compose (databases only)
2. ✅ Complete Auth Service
3. ✅ Complete API Gateway
4. ✅ Setup instructions
5. ✅ Database initialization scripts

---

## 🎯 Next Steps After Setup

Once you have Auth Service working:

1. **Test all auth endpoints** with Postman
2. **Implement Exam Service** controllers and routes
3. **Add File Service** with multer for uploads
4. **Build Electron app** that connects to the API
5. **Integrate Monaco Editor** in Electron

The foundation is solid - now you can build incrementally! 🚀
