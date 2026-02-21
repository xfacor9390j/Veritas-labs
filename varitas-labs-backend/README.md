# Varitas Labs - Backend Microservices

A secure, scalable microservices backend for the Varitas Labs code examination platform built with Express.js, TypeScript, and PostgreSQL.

## 🏗️ Architecture Overview

This project follows a microservices architecture with the following services:

```
┌─────────────────┐
│  Electron App   │
│   (Frontend)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Gateway    │ :3000
│  (Entry Point)  │
└────────┬────────┘
         │
    ┌────┴────┬────────┬──────────┬────────────┐
    │         │        │          │            │
    ▼         ▼        ▼          ▼            ▼
┌────────┐ ┌────┐ ┌──────┐ ┌──────────┐ ┌──────────┐
│  Auth  │ │Exam│ │ File │ │Submission│ │Monitoring│
│:3001   │ │:3002 │:3003 │ │  :3004   │ │  :3005   │
└────────┘ └────┘ └──────┘ └──────────┘ └──────────┘
     │        │       │          │            │
     └────────┴───┬───┴──────────┴────────────┘
                  │
         ┌────────┴────────┐
         │                 │
    ┌────▼────┐      ┌─────▼─────┐
    │PostgreSQL│      │  MongoDB  │
    │  :5432   │      │   :27017  │
    └──────────┘      └───────────┘
```

## 📦 Services

### 1. **API Gateway** (Port 3000)
- Entry point for all client requests
- Routes requests to appropriate microservices
- Implements rate limiting and CORS
- Load balancing and service discovery

### 2. **Auth Service** (Port 3001)
- User registration and authentication
- JWT token generation and validation
- Role-based access control (Professor, Student, Admin)
- Password management

### 3. **Exam Service** (Port 3002)
- Exam creation and management
- Exam code generation
- Student enrollment
- Exam scheduling and status management

### 4. **File Service** (Port 3003)
- Spring Boot starter file distribution
- README/Question paper management
- File upload and validation
- File structure management

### 5. **Submission Service** (Port 3004)
- Student code submission handling
- Automatic ZIP file generation
- Manual and auto-submission
- Grading and feedback

### 6. **Monitoring Service** (Port 3005)
- Real-time student activity tracking
- Tab switching detection
- Copy-paste attempt logging
- Suspicious activity alerts

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+
- MongoDB 7+

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/varitas-labs-backend.git
cd varitas-labs-backend
```

2. **Install dependencies for all services**
```bash
npm run install:all
```

3. **Set up environment variables**

Create `.env` files in each service directory (use `.env.example` as template):

```bash
# Copy example env files
cp services/api-gateway/.env.example services/api-gateway/.env
cp services/auth-service/.env.example services/auth-service/.env
# Repeat for all services
```

4. **Start databases with Docker**
```bash
docker-compose up -d postgres redis mongodb
```

5. **Run database migrations**
```bash
psql -U varitas_admin -d varitas_db -f scripts/init-db.sql
```

### Development

**Run all services concurrently:**
```bash
npm run dev:all
```

**Run individual services:**
```bash
npm run dev:gateway    # API Gateway
npm run dev:auth       # Auth Service
npm run dev:exam       # Exam Service
npm run dev:file       # File Service
npm run dev:submission # Submission Service
npm run dev:monitoring # Monitoring Service
```

### Production

**Build all services:**
```bash
npm run build:all
```

**Run with Docker:**
```bash
docker-compose up -d
```

## 📚 API Documentation

### Auth Service

**Register User**
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "professor@university.edu",
  "password": "SecurePass123!",
  "fullName": "Dr. John Doe",
  "role": "professor",
  "university": "MIT",
  "department": "Computer Science"
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "professor@university.edu",
  "password": "SecurePass123!"
}
```

**Get Profile**
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Exam Service

**Create Exam**
```http
POST /api/exams
Authorization: Bearer <professor-token>
Content-Type: application/json

{
  "title": "Spring Boot Mid-term",
  "description": "Build a REST API",
  "startTime": "2025-01-15T10:00:00Z",
  "endTime": "2025-01-15T12:00:00Z",
  "durationMinutes": 120,
  "maxStudents": 50
}
```

**Join Exam**
```http
POST /api/exams/join
Authorization: Bearer <student-token>
Content-Type: application/json

{
  "examCode": "EXAM1234"
}
```

**Get Exam Details**
```http
GET /api/exams/:examId
Authorization: Bearer <token>
```

### File Service

**Upload Starter Files**
```http
POST /api/files/upload/:examId
Authorization: Bearer <professor-token>
Content-Type: multipart/form-data

files: <spring-boot-starter.zip>
readme: <README.md>
```

**Download Exam Files**
```http
GET /api/files/:examId
Authorization: Bearer <student-token>
```

### Submission Service

**Submit Exam**
```http
POST /api/submissions/:examId
Authorization: Bearer <student-token>
Content-Type: multipart/form-data

files: <student-code.zip>
```

**Get Submissions**
```http
GET /api/submissions/exam/:examId
Authorization: Bearer <professor-token>
```

### Monitoring Service

**Log Event**
```http
POST /api/monitoring/event
Authorization: Bearer <student-token>
Content-Type: application/json

{
  "examId": "uuid",
  "eventType": "tab_switch",
  "eventData": { "timestamp": "2025-01-15T10:30:00Z" },
  "severity": "medium"
}
```

**Get Student Activity**
```http
GET /api/monitoring/student/:studentId/exam/:examId
Authorization: Bearer <professor-token>
```

## 🗄️ Database Schema

### Users Table
- `id` (UUID, PK)
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `full_name` (VARCHAR)
- `role` (ENUM: professor, student, admin)
- `university` (VARCHAR)
- `department` (VARCHAR)
- `student_id` (VARCHAR)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Exams Table
- `id` (UUID, PK)
- `exam_code` (VARCHAR, UNIQUE)
- `title` (VARCHAR)
- `description` (TEXT)
- `professor_id` (UUID, FK → users)
- `start_time` (TIMESTAMP)
- `end_time` (TIMESTAMP)
- `duration_minutes` (INTEGER)
- `max_students` (INTEGER)
- `auto_submit` (BOOLEAN)
- `status` (ENUM: draft, scheduled, active, completed, cancelled)

### Exam Participants Table
- `id` (UUID, PK)
- `exam_id` (UUID, FK → exams)
- `student_id` (UUID, FK → users)
- `joined_at` (TIMESTAMP)
- `status` (ENUM: registered, active, submitted, absent)
- `submission_time` (TIMESTAMP)

### Submissions Table
- `id` (UUID, PK)
- `exam_id` (UUID, FK → exams)
- `student_id` (UUID, FK → users)
- `submission_file_path` (TEXT)
- `submitted_at` (TIMESTAMP)
- `is_late` (BOOLEAN)
- `grade` (DECIMAL)
- `feedback` (TEXT)

### Monitoring Events Table
- `id` (UUID, PK)
- `exam_id` (UUID, FK → exams)
- `student_id` (UUID, FK → users)
- `event_type` (VARCHAR)
- `event_data` (JSONB)
- `severity` (ENUM: low, medium, high, critical)
- `timestamp` (TIMESTAMP)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Rate limiting
- CORS protection
- Helmet.js security headers
- SQL injection prevention
- XSS protection
- Input validation
- Secure file uploads

## 🧪 Testing

```bash
# Run tests for all services
npm run test:all

# Run tests for individual service
cd services/auth-service && npm test
```

## 📊 Monitoring

Access service health endpoints:
- API Gateway: http://localhost:3000/health
- Auth Service: http://localhost:3001/health
- Exam Service: http://localhost:3002/health
- File Service: http://localhost:3003/health
- Submission Service: http://localhost:3004/health
- Monitoring Service: http://localhost:3005/health

## 🚢 Deployment

### Docker Deployment

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Kubernetes Deployment (Future)

Kubernetes manifests will be added for:
- Service deployments
- Horizontal Pod Autoscaling
- Persistent Volume Claims
- ConfigMaps and Secrets
- Ingress configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Team

- Abhinay Jetti
- Sriram Kolluri
- Sathvik Reddy Aileni
- Muzakeer Ahmed

## 📧 Contact

For questions or support, contact: support@varitaslabs.com
