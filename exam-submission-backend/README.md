# Exam Submission Backend API

A complete TypeScript backend for handling exam submissions with file upload, download, and grading capabilities.

## 🚀 Features

- ✅ File upload with ZIP validation
- ✅ Submission management (create, read, download)
- ✅ File viewing from ZIP archives
- ✅ Grading system
- ✅ Statistics and analytics
- ✅ Authentication & Authorization
- ✅ PostgreSQL database
- ✅ TypeScript for type safety

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

## 🛠️ Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Create a PostgreSQL database:

```bash
createdb varitas_labs
```

Run the migration:

```bash
psql -d varitas_labs -f database/schema.sql
```

### 3. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=varitas_labs
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d

MAX_FILE_SIZE=50mb
UPLOAD_DIR=uploads/submissions

CORS_ORIGIN=http://localhost:5173
```

## 🚀 Running the Server

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Health Check

```http
GET /health
```

### Submissions

#### Upload Submission
```http
POST /api/submissions/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

Body:
- file: ZIP file
- examId: string
- studentId: string
```

#### Get Exam Submissions (Professor)
```http
GET /api/submissions/exam/:examId
Authorization: Bearer <token>
```

#### Download Submission
```http
GET /api/submissions/:submissionId/download
Authorization: Bearer <token>
```

#### View File from Submission
```http
POST /api/submissions/:submissionId/view-file
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "filePath": "src/main/java/Main.java"
}
```

#### Get Statistics
```http
GET /api/submissions/exam/:examId/statistics
Authorization: Bearer <token>
```

#### Update Grade
```http
PUT /api/submissions/:submissionId/grade
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "grade": 85,
  "feedback": "Good work!"
}
```

### Exams

#### Get My Exams (Professor)
```http
GET /api/exams/my-exams
Authorization: Bearer <token>
```

#### Get Exam by ID
```http
GET /api/exams/:examId
Authorization: Bearer <token>
```

#### Get Exam by Code
```http
GET /api/exams/code/:examCode
Authorization: Bearer <token>
```

## 📂 Project Structure

```
exam-submission-backend/
├── src/
│   ├── config/
│   │   └── database.ts           # Database configuration
│   ├── controllers/
│   │   ├── submission.controller.ts
│   │   └── exam.controller.ts
│   ├── models/
│   │   ├── submission.model.ts
│   │   └── exam.model.ts
│   ├── routes/
│   │   ├── submission.routes.ts
│   │   └── exam.routes.ts
│   ├── middleware/
│   │   └── auth.ts               # Authentication middleware
│   ├── types/
│   │   └── index.ts              # TypeScript types
│   └── index.ts                  # Main application
├── database/
│   └── schema.sql                # Database schema
├── uploads/
│   └── submissions/              # Uploaded files
├── package.json
├── tsconfig.json
└── .env.example
```

## 🔐 Authentication

This API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🎯 Usage Example with Electron

### Update your Electron main.js

```javascript
ipcMain.handle('file:createZip', async () => {
  try {
    const archiver = require('archiver');
    const FormData = require('form-data');
    const examFolder = path.join(app.getPath('userData'), 'current-exam');
    const outputPath = path.join(app.getPath('userData'), 'submission.zip');
    
    // Create ZIP
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve) => {
      output.on('close', async () => {
        try {
          const token = store.get('authToken');
          const user = store.get('user');
          const examData = store.get('currentExamData');
          
          // Read ZIP file
          const zipBuffer = fs.readFileSync(outputPath);
          
          // Create form data
          const form = new FormData();
          form.append('file', zipBuffer, 'submission.zip');
          form.append('examId', examData.examId);
          form.append('studentId', user.id);
          
          // Upload to backend
          const response = await axios.post(
            'http://localhost:3000/api/submissions/upload',
            form,
            {
              headers: {
                ...form.getHeaders(),
                'Authorization': `Bearer ${token}`
              }
            }
          );
          
          resolve({ 
            success: true, 
            submissionId: response.data.data.submissionId 
          });
        } catch (error) {
          resolve({ success: false, message: error.message });
        }
      });
      
      archive.on('error', (err) => resolve({ success: false, message: err.message }));
      archive.pipe(output);
      archive.directory(examFolder, false);
      archive.finalize();
    });
  } catch (error) {
    return { success: false, message: error.message };
  }
});
```

### Update your React Dashboard

```javascript
// In mockAPI.js, replace with real API calls
export const api = {
  getExams: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:3000/api/exams/my-exams', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    return data;
  },

  getSubmissions: async (examId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3000/api/submissions/exam/${examId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    return data;
  },

  viewFile: async (submissionId, filePath) => {
    const token = localStorage.getItem('token');
    const response = await fetch(
      `http://localhost:3000/api/submissions/${submissionId}/view-file`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filePath })
      }
    );
    const data = await response.json();
    return data.data;
  },

  downloadSubmission: async (submissionId) => {
    const token = localStorage.getItem('token');
    window.open(
      `http://localhost:3000/api/submissions/${submissionId}/download?token=${token}`,
      '_blank'
    );
  }
};
```

## 📊 Database Schema

The backend uses PostgreSQL with the following main tables:

- `submissions` - Stores submission records
- `exams` - Stores exam information
- `users` - Stores user accounts
- `exam_participants` - Tracks exam participation

See `database/schema.sql` for complete schema.

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| DB_HOST | PostgreSQL host | localhost |
| DB_PORT | PostgreSQL port | 5432 |
| DB_NAME | Database name | varitas_labs |
| DB_USER | Database user | postgres |
| DB_PASSWORD | Database password | - |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRES_IN | Token expiration | 7d |
| MAX_FILE_SIZE | Max upload size | 50mb |
| CORS_ORIGIN | Allowed origin | http://localhost:5173 |

## 🧪 Testing the API

Use cURL or Postman to test endpoints:

```bash
# Health check
curl http://localhost:3000/health

# Upload submission (with token)
curl -X POST http://localhost:3000/api/submissions/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@submission.zip" \
  -F "examId=exam-uuid" \
  -F "studentId=student-uuid"
```

## 📝 Notes

- All file uploads must be ZIP files
- Maximum file size is 50MB (configurable)
- Submissions are stored in `uploads/submissions/`
- Each student can only submit once per exam (subsequent submissions replace previous ones)
- Late submissions are automatically flagged

## 🤝 Integration

This backend works seamlessly with:
- ✅ Electron desktop app for students
- ✅ React dashboard for professors
- ✅ Any frontend that can make HTTP requests

## 📄 License

MIT
