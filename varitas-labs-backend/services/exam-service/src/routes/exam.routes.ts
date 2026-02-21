import { Router } from 'express';
import { ExamController } from '../controllers/exam.controller';
import { SubmissionController } from '../controllers/submission.controller';
import { authenticate, authorize } from '../utils/jwt';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// ============================================
// EXAM ROUTES
// ============================================

// Validation rules
const createExamValidation = [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('startTime').isISO8601().withMessage('Start time must be a valid date'),
  body('endTime').isISO8601().withMessage('End time must be a valid date'),
  body('durationMinutes').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute')
];

const joinExamValidation = [
  body('examCode').trim().isLength({ min: 8, max: 8 }).withMessage('Exam code must be 8 characters')
];

// Exam routes
router.post('/', authenticate, authorize('professor'), createExamValidation, ExamController.createExam);
router.get('/my-exams', authenticate, ExamController.getMyExams);
router.get('/:examId', authenticate, ExamController.getExamById);
router.put('/:examId', authenticate, authorize('professor'), ExamController.updateExam);
router.delete('/:examId', authenticate, authorize('professor'), ExamController.deleteExam);
router.post('/join', authenticate, authorize('student'), joinExamValidation, ExamController.joinExam);
router.get('/:examId/participants', authenticate, authorize('professor'), ExamController.getParticipants);
router.get('/:examId/statistics', authenticate, authorize('professor'), ExamController.getStatistics);

// ============================================
// SUBMISSION ROUTES
// ============================================

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/submissions');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const examId = req.body.examId;
    const studentId = req.body.studentId;
    const timestamp = Date.now();
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${examId}-${studentId}-${timestamp}-${sanitizedFilename}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Only allow ZIP files
    if (file.mimetype === 'application/zip' || 
        file.mimetype === 'application/x-zip-compressed' ||
        file.originalname.endsWith('.zip')) {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'));
    }
  }
});

// Submission routes (prefixed with /submissions in app.ts)
router.post('/submissions/upload', authenticate, upload.single('file'), SubmissionController.uploadSubmission);
router.get('/submissions/exam/:examId', authenticate, authorize('professor', 'admin'), SubmissionController.getExamSubmissions);
router.get('/submissions/:submissionId/download', authenticate, authorize('professor', 'admin'), SubmissionController.downloadSubmission);
router.post('/submissions/:submissionId/view-file', authenticate, authorize('professor', 'admin'), SubmissionController.viewFile);
router.get('/submissions/exam/:examId/statistics', authenticate, authorize('professor', 'admin'), SubmissionController.getStatistics);
router.put('/submissions/:submissionId/grade', authenticate, authorize('professor', 'admin'), SubmissionController.updateGrade);

export default router;