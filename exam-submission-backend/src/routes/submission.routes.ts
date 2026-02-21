import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { SubmissionController } from '../controllers/submission.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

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

// Upload submission (Student)
router.post(
  '/upload',
  authenticateToken,
  upload.single('file'),
  SubmissionController.uploadSubmission
);

// Get submissions for an exam (Professor)
router.get(
  '/exam/:examId',
  authenticateToken,
  requireRole(['professor', 'admin']),
  SubmissionController.getExamSubmissions
);

// Download submission (Professor)
router.get(
  '/:submissionId/download',
  authenticateToken,
  requireRole(['professor', 'admin']),
  SubmissionController.downloadSubmission
);

// View specific file from submission (Professor)
router.post(
  '/:submissionId/view-file',
  authenticateToken,
  requireRole(['professor', 'admin']),
  SubmissionController.viewFile
);

// Get submission statistics (Professor)
router.get(
  '/exam/:examId/statistics',
  authenticateToken,
  requireRole(['professor', 'admin']),
  SubmissionController.getStatistics
);

// Update submission grade (Professor)
router.put(
  '/:submissionId/grade',
  authenticateToken,
  requireRole(['professor', 'admin']),
  SubmissionController.updateGrade
);

export default router;
