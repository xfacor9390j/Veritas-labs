import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import submissionRoutes from './routes/submission.routes';
import examRoutes from './routes/exam.routes';
import path from 'path';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3007;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving for uploads (optional - for direct file access)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/submissions', submissionRoutes);
app.use('/api/exams', examRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('❌ Server error:', err);
  
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   🚀 Exam Submission API Server Running      ║
║                                               ║
║   Port: ${PORT}                                   ║
║   Environment: ${process.env.NODE_ENV || 'development'}                  ║
║   Time: ${new Date().toLocaleString()}            ║
║                                               ║
╚═══════════════════════════════════════════════╝
  `);
  
  console.log('\n📡 Available endpoints:');
  console.log('   GET    /health');
  console.log('   POST   /api/submissions/upload');
  console.log('   GET    /api/submissions/exam/:examId');
  console.log('   GET    /api/submissions/:submissionId/download');
  console.log('   POST   /api/submissions/:submissionId/view-file');
  console.log('   GET    /api/submissions/exam/:examId/statistics');
  console.log('   PUT    /api/submissions/:submissionId/grade');
  console.log('   GET    /api/exams/my-exams');
  console.log('   GET    /api/exams/:examId');
  console.log('   GET    /api/exams/code/:examCode');
  console.log('');
});

export default app;
