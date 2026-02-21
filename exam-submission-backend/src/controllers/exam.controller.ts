import { Response } from 'express';
import { ExamModel } from '../models/exam.model';
import { AuthRequest } from '../middleware/auth';

export class ExamController {
  /**
   * Get professor's exams
   */
  static async getMyExams(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
        return;
      }

      const exams = await ExamModel.getByProfessor(req.user.id);

      res.json({
        success: true,
        data: exams
      });
    } catch (error) {
      console.error('❌ Error fetching exams:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch exams'
      });
    }
  }

  /**
   * Get exam by ID
   */
  static async getExamById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { examId } = req.params;

      const exam = await ExamModel.findById(examId);

      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      res.json({
        success: true,
        data: exam
      });
    } catch (error) {
      console.error('❌ Error fetching exam:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch exam'
      });
    }
  }

  /**
   * Get exam by code
   */
  static async getExamByCode(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { examCode } = req.params;

      const exam = await ExamModel.findByExamCode(examCode);

      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      res.json({
        success: true,
        data: exam
      });
    } catch (error) {
      console.error('❌ Error fetching exam:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch exam'
      });
    }
  }
}
