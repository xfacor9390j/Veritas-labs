import { Router } from 'express';
import { ExamController } from '../controllers/exam.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Get professor's exams
router.get(
  '/my-exams',
  authenticateToken,
  requireRole(['professor', 'admin']),
  ExamController.getMyExams
);

// Get exam by ID
router.get(
  '/:examId',
  authenticateToken,
  ExamController.getExamById
);

// Get exam by code
router.get(
  '/code/:examCode',
  authenticateToken,
  ExamController.getExamByCode
);

export default router;
