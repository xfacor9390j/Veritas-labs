# Varitas Labs API Documentation

## Base URL
```
Development: http://localhost:3000/api
Production: https://api.varitaslabs.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Auth Service Endpoints

### 1. Register User

**POST** `/auth/register`

Register a new user (professor or student).

**Request Body:**
```json
{
  "email": "user@university.edu",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "role": "professor|student|admin",
  "university": "MIT",
  "department": "Computer Science",
  "studentId": "S12345" // Required only for students
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@university.edu",
      "fullName": "John Doe",
      "role": "professor",
      "university": "MIT",
      "department": "Computer Science"
    },
    "token": "jwt_token_here"
  }
}
```

**Password Requirements:**
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@$!%*?&)

---

### 2. Login

**POST** `/auth/login`

Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "email": "user@university.edu",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@university.edu",
      "fullName": "John Doe",
      "role": "professor"
    },
    "token": "jwt_token_here"
  }
}
```

---

### 3. Get Profile

**GET** `/auth/profile`

Get current user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "uuid",
    "email": "user@university.edu",
    "fullName": "John Doe",
    "role": "professor",
    "university": "MIT",
    "department": "Computer Science",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### 4. Update Profile

**PUT** `/auth/profile`

Update user profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fullName": "Dr. John Doe",
  "university": "Stanford University",
  "department": "Software Engineering"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "uuid",
    "email": "user@university.edu",
    "fullName": "Dr. John Doe",
    "role": "professor",
    "university": "Stanford University",
    "department": "Software Engineering"
  }
}
```

---

### 5. Change Password

**POST** `/auth/change-password`

Change user's password.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewSecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### 6. Verify Token

**POST** `/auth/verify`

Verify if a JWT token is valid.

**Request Body:**
```json
{
  "token": "jwt_token_here"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "userId": "uuid",
    "email": "user@university.edu",
    "role": "professor",
    "iat": 1640000000,
    "exp": 1640086400
  }
}
```

---

## Exam Service Endpoints

### 1. Create Exam

**POST** `/exams`

Create a new exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Request Body:**
```json
{
  "title": "Spring Boot Midterm Exam",
  "description": "Build a REST API with Spring Boot and JPA",
  "startTime": "2025-02-01T10:00:00Z",
  "endTime": "2025-02-01T12:00:00Z",
  "durationMinutes": 120,
  "maxStudents": 50,
  "autoSubmit": true,
  "allowLateSubmission": false,
  "lateSubmissionPenalty": 10
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Exam created successfully",
  "data": {
    "id": "uuid",
    "examCode": "ABC12345",
    "title": "Spring Boot Midterm Exam",
    "description": "Build a REST API with Spring Boot and JPA",
    "professorId": "uuid",
    "startTime": "2025-02-01T10:00:00Z",
    "endTime": "2025-02-01T12:00:00Z",
    "durationMinutes": 120,
    "maxStudents": 50,
    "autoSubmit": true,
    "status": "draft",
    "createdAt": "2025-01-15T00:00:00Z"
  }
}
```

---

### 2. Get Exam by ID

**GET** `/exams/:examId`

Get exam details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Exam retrieved successfully",
  "data": {
    "id": "uuid",
    "examCode": "ABC12345",
    "title": "Spring Boot Midterm Exam",
    "description": "Build a REST API",
    "startTime": "2025-02-01T10:00:00Z",
    "endTime": "2025-02-01T12:00:00Z",
    "durationMinutes": 120,
    "status": "active",
    "professor": {
      "id": "uuid",
      "fullName": "Dr. John Doe",
      "email": "prof@university.edu"
    }
  }
}
```

---

### 3. Get My Exams

**GET** `/exams/my-exams?page=1&limit=10`

Get exams created by the professor or joined by the student.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response (200):**
```json
{
  "success": true,
  "message": "Exams retrieved successfully",
  "data": {
    "exams": [...],
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

---

### 4. Join Exam

**POST** `/exams/join`

Student joins an exam using exam code.

**Headers:**
```
Authorization: Bearer <student_token>
```

**Request Body:**
```json
{
  "examCode": "ABC12345"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Successfully joined exam",
  "data": {
    "examId": "uuid",
    "studentId": "uuid",
    "joinedAt": "2025-01-15T00:00:00Z",
    "status": "registered"
  }
}
```

---

### 5. Update Exam

**PUT** `/exams/:examId`

Update exam details (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Request Body:**
```json
{
  "title": "Updated Exam Title",
  "description": "Updated description",
  "startTime": "2025-02-01T11:00:00Z"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Exam updated successfully",
  "data": { /* updated exam object */ }
}
```

---

### 6. Delete Exam

**DELETE** `/exams/:examId`

Delete an exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Exam deleted successfully"
}
```

---

### 7. Get Exam Statistics

**GET** `/exams/:examId/statistics`

Get statistics for an exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "totalParticipants": 45,
    "activeParticipants": 12,
    "submittedParticipants": 30,
    "absentParticipants": 3
  }
}
```

---

### 8. Get Exam Participants

**GET** `/exams/:examId/participants`

Get list of students in an exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Participants retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "student": {
        "id": "uuid",
        "fullName": "Jane Doe",
        "email": "jane@university.edu",
        "studentId": "S12345"
      },
      "joinedAt": "2025-01-15T00:00:00Z",
      "status": "submitted",
      "submissionTime": "2025-02-01T11:45:00Z",
      "isLate": false
    }
  ]
}
```

---

## File Service Endpoints

### 1. Upload Exam Files

**POST** `/files/upload/:examId`

Upload starter files and README for an exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `starterFile`: ZIP file containing Spring Boot project
- `readme`: README.md file with questions

**Response (201):**
```json
{
  "success": true,
  "message": "Files uploaded successfully",
  "data": {
    "starterFile": {
      "id": "uuid",
      "fileName": "spring-boot-starter.zip",
      "fileSize": 1024000,
      "filePath": "/uploads/exam-uuid/starter.zip"
    },
    "readme": {
      "id": "uuid",
      "fileName": "README.md",
      "fileSize": 2048,
      "filePath": "/uploads/exam-uuid/README.md"
    }
  }
}
```

---

### 2. Download Exam Files

**GET** `/files/:examId`

Download exam files (Student only - after joining).

**Headers:**
```
Authorization: Bearer <student_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Files retrieved successfully",
  "data": {
    "starterFile": {
      "fileName": "spring-boot-starter.zip",
      "downloadUrl": "/api/files/download/uuid"
    },
    "readme": {
      "fileName": "README.md",
      "content": "# Exam Instructions\n..."
    }
  }
}
```

---

## Submission Service Endpoints

### 1. Submit Exam

**POST** `/submissions/:examId`

Submit exam solution (Student only).

**Headers:**
```
Authorization: Bearer <student_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `submission`: ZIP file containing student's code

**Response (201):**
```json
{
  "success": true,
  "message": "Exam submitted successfully",
  "data": {
    "id": "uuid",
    "examId": "uuid",
    "studentId": "uuid",
    "submittedAt": "2025-02-01T11:45:00Z",
    "isLate": false,
    "fileName": "student-submission.zip",
    "fileSize": 2048000
  }
}
```

---

### 2. Get My Submission

**GET** `/submissions/exam/:examId/my-submission`

Get student's own submission.

**Headers:**
```
Authorization: Bearer <student_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Submission retrieved successfully",
  "data": {
    "id": "uuid",
    "examId": "uuid",
    "submittedAt": "2025-02-01T11:45:00Z",
    "isLate": false,
    "grade": 85.5,
    "feedback": "Good work! Some improvements needed in error handling.",
    "gradedAt": "2025-02-05T10:00:00Z"
  }
}
```

---

### 3. Get All Submissions (Professor)

**GET** `/submissions/exam/:examId`

Get all submissions for an exam (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Submissions retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "student": {
        "id": "uuid",
        "fullName": "Jane Doe",
        "email": "jane@university.edu"
      },
      "submittedAt": "2025-02-01T11:45:00Z",
      "isLate": false,
      "grade": 85.5,
      "downloadUrl": "/api/submissions/download/uuid"
    }
  ]
}
```

---

### 4. Grade Submission

**POST** `/submissions/:submissionId/grade`

Grade a student's submission (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Request Body:**
```json
{
  "grade": 85.5,
  "feedback": "Excellent work! Minor improvements needed in documentation."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Submission graded successfully",
  "data": {
    "id": "uuid",
    "grade": 85.5,
    "feedback": "Excellent work!",
    "gradedAt": "2025-02-05T10:00:00Z"
  }
}
```

---

## Monitoring Service Endpoints

### 1. Log Event

**POST** `/monitoring/event`

Log a monitoring event (Student client).

**Headers:**
```
Authorization: Bearer <student_token>
```

**Request Body:**
```json
{
  "examId": "uuid",
  "eventType": "tab_switch",
  "eventData": {
    "fromTab": "exam",
    "toTab": "browser",
    "timestamp": "2025-02-01T10:30:00Z"
  },
  "severity": "medium"
}
```

**Event Types:**
- `tab_switch`
- `copy_attempt`
- `paste_attempt`
- `window_blur`
- `fullscreen_exit`
- `suspicious_activity`
- `network_change`

**Response (201):**
```json
{
  "success": true,
  "message": "Event logged successfully"
}
```

---

### 2. Get Student Activity

**GET** `/monitoring/student/:studentId/exam/:examId`

Get activity log for a student (Professor only).

**Headers:**
```
Authorization: Bearer <professor_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Activity retrieved successfully",
  "data": {
    "student": {
      "id": "uuid",
      "fullName": "Jane Doe"
    },
    "events": [
      {
        "id": "uuid",
        "eventType": "tab_switch",
        "eventData": { /* event details */ },
        "severity": "medium",
        "timestamp": "2025-02-01T10:30:00Z"
      }
    ],
    "summary": {
      "totalEvents": 15,
      "criticalEvents": 0,
      "highEvents": 2,
      "mediumEvents": 8,
      "lowEvents": 5
    }
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (only in development)"
}
```

### Common Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Rate Limiting

API Gateway implements rate limiting:
- **Window:** 15 minutes
- **Max Requests:** 100 per IP
- **Response (429):**
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## WebSocket Events (Real-time Monitoring)

Connect to: `ws://localhost:3005/ws`

**Client → Server:**
```json
{
  "type": "subscribe",
  "examId": "uuid",
  "token": "jwt_token"
}
```

**Server → Client (Events):**
```json
{
  "type": "monitoring_event",
  "data": {
    "studentId": "uuid",
    "studentName": "Jane Doe",
    "eventType": "tab_switch",
    "severity": "medium",
    "timestamp": "2025-02-01T10:30:00Z"
  }
}
```

---

## Best Practices

1. **Always include Authorization header** for protected endpoints
2. **Handle token expiration** - tokens expire after 24 hours
3. **Validate input** on client-side before sending
4. **Check response status** before parsing data
5. **Implement retry logic** for failed requests
6. **Use WebSocket** for real-time monitoring instead of polling
7. **Compress large files** before uploading

---

## Support

For API issues or questions:
- Email: support@varitaslabs.com
- Documentation: https://docs.varitaslabs.com
