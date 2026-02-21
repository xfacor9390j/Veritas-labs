# Varitas Labs Backend - Project Structure

```
varitas-labs-backend/
│
├── services/                          # Microservices
│   │
│   ├── api-gateway/                   # API Gateway Service (Port 3000)
│   │   ├── src/
│   │   │   ├── index.ts              # Main server file
│   │   │   ├── middlewares/          # Custom middlewares
│   │   │   └── config/               # Configuration files
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── auth-service/                  # Authentication Service (Port 3001)
│   │   ├── src/
│   │   │   ├── index.ts              # Main server file
│   │   │   ├── database.ts           # Database connection
│   │   │   ├── controllers/          # Request handlers
│   │   │   │   └── auth.controller.ts
│   │   │   ├── models/               # Data models
│   │   │   │   └── user.model.ts
│   │   │   ├── routes/               # API routes
│   │   │   │   └── auth.routes.ts
│   │   │   ├── utils/                # Utilities
│   │   │   │   └── jwt.ts
│   │   │   └── middlewares/          # Auth middlewares
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── exam-service/                  # Exam Management Service (Port 3002)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── database.ts
│   │   │   ├── controllers/
│   │   │   │   └── exam.controller.ts
│   │   │   ├── models/
│   │   │   │   ├── exam.model.ts
│   │   │   │   └── participant.model.ts
│   │   │   ├── routes/
│   │   │   │   └── exam.routes.ts
│   │   │   ├── utils/
│   │   │   │   └── exam-code-generator.ts
│   │   │   └── services/
│   │   │       └── exam.service.ts
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── file-service/                  # File Management Service (Port 3003)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── database.ts           # MongoDB connection
│   │   │   ├── controllers/
│   │   │   │   └── file.controller.ts
│   │   │   ├── models/
│   │   │   │   └── file.model.ts
│   │   │   ├── routes/
│   │   │   │   └── file.routes.ts
│   │   │   ├── utils/
│   │   │   │   ├── upload.ts
│   │   │   │   └── zip-handler.ts
│   │   │   └── services/
│   │   │       └── file.service.ts
│   │   ├── uploads/                  # Temporary upload directory
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   ├── submission-service/            # Submission Service (Port 3004)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── database.ts
│   │   │   ├── controllers/
│   │   │   │   └── submission.controller.ts
│   │   │   ├── models/
│   │   │   │   └── submission.model.ts
│   │   │   ├── routes/
│   │   │   │   └── submission.routes.ts
│   │   │   ├── utils/
│   │   │   │   └── grading.ts
│   │   │   └── services/
│   │   │       ├── submission.service.ts
│   │   │       └── auto-submit.service.ts
│   │   ├── submissions/              # Student submissions storage
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   │
│   └── monitoring-service/            # Activity Monitoring Service (Port 3005)
│       ├── src/
│       │   ├── index.ts
│       │   ├── database.ts
│       │   ├── controllers/
│       │   │   └── monitoring.controller.ts
│       │   ├── models/
│       │   │   └── event.model.ts
│       │   ├── routes/
│       │   │   └── monitoring.routes.ts
│       │   ├── utils/
│       │   │   └── event-processor.ts
│       │   └── services/
│       │       ├── monitoring.service.ts
│       │       └── websocket.service.ts
│       ├── Dockerfile
│       ├── package.json
│       ├── tsconfig.json
│       └── .env.example
│
├── shared/                            # Shared code across services
│   ├── types.ts                      # Common TypeScript types
│   ├── utils.ts                      # Shared utility functions
│   ├── constants.ts                  # Application constants
│   └── interfaces/                   # Shared interfaces
│       ├── user.interface.ts
│       ├── exam.interface.ts
│       └── response.interface.ts
│
├── scripts/                           # Utility scripts
│   ├── init-db.sql                   # Database initialization
│   ├── seed-data.sql                 # Sample data
│   ├── migrate.sh                    # Migration script
│   └── backup.sh                     # Backup script
│
├── docker-compose.yml                 # Docker orchestration
├── package.json                       # Root package.json
├── README.md                          # Project documentation
├── .gitignore                        # Git ignore rules
└── .env.example                      # Environment variables template

```

## Service Responsibilities

### 1. API Gateway (Port 3000)
**Purpose:** Single entry point for all client requests
- Routes requests to appropriate microservices
- Rate limiting and throttling
- CORS and security headers
- Request/response logging
- Load balancing

### 2. Auth Service (Port 3001)
**Purpose:** Authentication and user management
- User registration (Professor/Student/Admin)
- Login with JWT tokens
- Token validation and refresh
- Password reset
- Role-based access control
- Session management

### 3. Exam Service (Port 3002)
**Purpose:** Exam lifecycle management
- Create and schedule exams
- Generate unique exam codes
- Manage exam metadata
- Student enrollment
- Exam status transitions (draft → scheduled → active → completed)
- Exam participant tracking

### 4. File Service (Port 3003)
**Purpose:** File storage and distribution
- Upload Spring Boot starter files
- Upload README/Question papers
- File validation and virus scanning
- Create project folder structures
- Distribute files to students
- Template management (Spring Boot, Node.js, etc.)

### 5. Submission Service (Port 3004)
**Purpose:** Student submission handling
- Accept code submissions
- Auto-generate ZIP files
- Manual submission support
- Auto-submit on time expiry
- Late submission tracking
- Grade management
- Feedback system

### 6. Monitoring Service (Port 3005)
**Purpose:** Real-time activity monitoring
- Tab switch detection
- Copy-paste attempt logging
- Window blur events
- Fullscreen exit detection
- Suspicious activity alerts
- Real-time WebSocket notifications to professors
- Activity timeline generation

## Data Flow Examples

### Student Joins Exam
```
1. Student → API Gateway → Auth Service (verify token)
2. Student → API Gateway → Exam Service (join with exam code)
3. Exam Service → File Service (get starter files)
4. File Service → Student (download starter files)
5. Student starts Monaco editor with files
```

### Student Submits Exam
```
1. Student → API Gateway → Auth Service (verify token)
2. Student creates ZIP in Electron app
3. Student → API Gateway → Submission Service (upload ZIP)
4. Submission Service → MongoDB (store file metadata)
5. Submission Service → PostgreSQL (update submission status)
6. Submission Service → Monitoring Service (log submission event)
```

### Real-time Monitoring
```
1. Student (tab switch) → API Gateway → Monitoring Service
2. Monitoring Service → PostgreSQL (log event)
3. Monitoring Service → WebSocket → Professor Dashboard
4. Professor sees real-time alert
```

## Technology Stack

### Core Technologies
- **Runtime:** Node.js 20+
- **Language:** TypeScript 5+
- **Framework:** Express.js 4+
- **Databases:**
  - PostgreSQL 15 (relational data)
  - MongoDB 7 (file metadata)
  - Redis 7 (caching, sessions)

### Libraries & Tools
- **Authentication:** jsonwebtoken, bcrypt
- **Validation:** express-validator
- **File Upload:** multer
- **Database:** pg, mongoose
- **API Documentation:** Swagger/OpenAPI
- **Testing:** Jest, Supertest
- **Logging:** Winston, Morgan
- **Containerization:** Docker, Docker Compose
- **Orchestration (Future):** Kubernetes

## Environment Variables

Each service requires its own `.env` file with:

```env
# Common
NODE_ENV=development|production
PORT=300X

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db
MONGODB_URL=mongodb://user:pass@host:27017/db
REDIS_URL=redis://host:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h

# File Upload
MAX_FILE_SIZE=104857600  # 100MB
UPLOAD_DIR=/app/uploads

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

## Next Steps

1. **Implement remaining services:**
   - Exam Service
   - File Service
   - Submission Service
   - Monitoring Service

2. **Add WebSocket support** for real-time monitoring

3. **Implement file upload** with multer and validation

4. **Add API documentation** with Swagger

5. **Write comprehensive tests** for all services

6. **Set up CI/CD pipeline** with GitHub Actions

7. **Add Kubernetes manifests** for production deployment

8. **Implement monitoring** with Prometheus and Grafana
