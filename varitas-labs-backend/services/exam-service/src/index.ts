import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import examRoutes from './routes/exam.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4000', 'http://localhost:3000'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Exam Service is healthy',
    timestamp: new Date()
  });
});

// Routes - Single file handles both exams and submissions
app.use('/', examRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   📝 Exam Service Running                     ║
║                                               ║
║   Port: ${PORT}                                   ║
║   Environment: ${process.env.NODE_ENV || 'development'}                  ║
║   Time: ${new Date().toLocaleString()}            ║
║                                               ║
╚═══════════════════════════════════════════════╝
  `);
  
  console.log('\n📡 Available endpoints:');
  console.log('   GET    /health');
  console.log('   POST   /exams');
  console.log('   GET    /exams/my-exams');
  console.log('   GET    /exams/:examId');
  console.log('   POST   /exams/join');
  console.log('   GET    /exams/:examId/participants');
  console.log('   POST   /submissions/upload');
  console.log('   GET    /submissions/exam/:examId');
  console.log('   GET    /submissions/:submissionId/download');
  console.log('   POST   /submissions/:submissionId/view-file');
  console.log('   GET    /submissions/exam/:examId/statistics');
  console.log('   PUT    /submissions/:submissionId/grade');
  console.log('');
});

export default app;