import { Response } from 'express';
import { AuthRequest } from '../utils/jwt';
import { ExamModel, ParticipantModel } from '../models/exam.model';
import { validationResult } from 'express-validator';

export class ExamController {
  /**
   * Create a new exam (Professor only)
   */
  static async createExam(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
        return;
      }

      if (!req.user || req.user.role !== 'professor') {
        res.status(403).json({
          success: false,
          message: 'Only professors can create exams'
        });
        return;
      }

      const {
        title,
        description,
        startTime,
        endTime,
        durationMinutes,
        maxStudents,
        autoSubmit,
        allowLateSubmission,
        lateSubmissionPenalty
      } = req.body;

      const exam = await ExamModel.create({
        title,
        description,
        professorId: req.user.userId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        durationMinutes,
        maxStudents,
        autoSubmit,
        allowLateSubmission,
        lateSubmissionPenalty
      });

      res.status(201).json({
        success: true,
        message: 'Exam created successfully',
        data: {
          id: exam.id,
          examCode: exam.exam_code,
          title: exam.title,
          description: exam.description,
          startTime: exam.start_time,
          endTime: exam.end_time,
          durationMinutes: exam.duration_minutes,
          maxStudents: exam.max_students,
          autoSubmit: exam.auto_submit,
          status: exam.status,
          createdAt: exam.created_at
        }
      });
    } catch (error: any) {
      console.error('Create exam error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create exam',
        error: error.message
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

      res.status(200).json({
        success: true,
        message: 'Exam retrieved successfully',
        data: {
          id: exam.id,
          examCode: exam.exam_code,
          title: exam.title,
          description: exam.description,
          startTime: exam.start_time,
          endTime: exam.end_time,
          durationMinutes: exam.duration_minutes,
          maxStudents: exam.max_students,
          autoSubmit: exam.auto_submit,
          allowLateSubmission: exam.allow_late_submission,
          status: exam.status,
          createdAt: exam.created_at
        }
      });
    } catch (error: any) {
      console.error('Get exam error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve exam',
        error: error.message
      });
    }
  }

  /**
   * Get exams by professor
   */
  static async getMyExams(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (req.user.role === 'professor') {
        const { exams, total } = await ExamModel.getByProfessor(req.user.userId, page, limit);

        res.status(200).json({
          success: true,
          message: 'Exams retrieved successfully',
          data: exams.map(exam => ({
            id: exam.id,
            examCode: exam.exam_code,
            title: exam.title,
            description: exam.description,
            startTime: exam.start_time,
            endTime: exam.end_time,
            status: exam.status,
            createdAt: exam.created_at
          })),
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        });
      } else {
        // TODO: Get exams for students (exams they've joined)
        res.status(200).json({
          success: true,
          message: 'Student exam retrieval not yet implemented',
          data: [],
          pagination: { total: 0, page, limit, totalPages: 0 }
        });
      }
    } catch (error: any) {
      console.error('Get my exams error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve exams',
        error: error.message
      });
    }
  }

  /**
   * Join exam with exam code (Student only)
   */
  static async joinExam(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
        return;
      }

      if (!req.user || req.user.role !== 'student') {
        res.status(403).json({
          success: false,
          message: 'Only students can join exams'
        });
        return;
      }

      const { examCode } = req.body;

      // Find exam by code
      const exam = await ExamModel.findByExamCode(examCode);
      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Invalid exam code'
        });
        return;
      }

      // Check if already joined
      const existing = await ParticipantModel.findByExamAndStudent(exam.id, req.user.userId);
      if (existing) {
        res.status(409).json({
          success: false,
          message: 'You have already joined this exam'
        });
        return;
      }

      // Check if exam has max students
      if (exam.max_students) {
        const participants = await ParticipantModel.getByExam(exam.id);
        if (participants.length >= exam.max_students) {
          res.status(400).json({
            success: false,
            message: 'Exam is full'
          });
          return;
        }
      }

      // Add participant
      const participant = await ParticipantModel.addParticipant(exam.id, req.user.userId);

      res.status(200).json({
        success: true,
        message: 'Successfully joined exam',
        data: {
          examId: exam.id,
          examCode: exam.exam_code,
          title: exam.title,
          startTime: exam.start_time,
          endTime: exam.end_time,
          durationMinutes: exam.duration_minutes,
          joinedAt: participant.joined_at
        }
      });
    } catch (error: any) {
      console.error('Join exam error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to join exam',
        error: error.message
      });
    }
  }

  /**
   * Get exam participants (Professor only)
   */
  static async getParticipants(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user || req.user.role !== 'professor') {
        res.status(403).json({
          success: false,
          message: 'Only professors can view participants'
        });
        return;
      }

      const { examId } = req.params;

      // Verify professor owns this exam
      const exam = await ExamModel.findById(examId);
      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      if (exam.professor_id !== req.user.userId) {
        res.status(403).json({
          success: false,
          message: 'You can only view participants for your own exams'
        });
        return;
      }

      const participants = await ParticipantModel.getByExam(examId);

      res.status(200).json({
        success: true,
        message: 'Participants retrieved successfully',
        data: participants.map(p => ({
          id: p.id,
          studentId: p.student_id,
          joinedAt: p.joined_at,
          status: p.status,
          submissionTime: p.submission_time,
          isLate: p.is_late
        }))
      });
    } catch (error: any) {
      console.error('Get participants error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve participants',
        error: error.message
      });
    }
  }

  /**
   * Get exam statistics (Professor only)
   */
  static async getStatistics(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user || req.user.role !== 'professor') {
        res.status(403).json({
          success: false,
          message: 'Only professors can view statistics'
        });
        return;
      }

      const { examId } = req.params;

      // Verify professor owns this exam
      const exam = await ExamModel.findById(examId);
      if (!exam || exam.professor_id !== req.user.userId) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      const stats = await ExamModel.getStatistics(examId);

      res.status(200).json({
        success: true,
        message: 'Statistics retrieved successfully',
        data: stats
      });
    } catch (error: any) {
      console.error('Get statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve statistics',
        error: error.message
      });
    }
  }

  /**
   * Update exam (Professor only)
   */
  static async updateExam(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user || req.user.role !== 'professor') {
        res.status(403).json({
          success: false,
          message: 'Only professors can update exams'
        });
        return;
      }

      const { examId } = req.params;

      // Verify professor owns this exam
      const exam = await ExamModel.findById(examId);
      if (!exam || exam.professor_id !== req.user.userId) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      const updates: any = {};
      const allowedFields = ['title', 'description', 'start_time', 'end_time', 'duration_minutes', 'max_students', 'status'];

      Object.keys(req.body).forEach(key => {
        if (allowedFields.includes(key)) {
          updates[key] = req.body[key];
        }
      });

      const updatedExam = await ExamModel.update(examId, updates);

      res.status(200).json({
        success: true,
        message: 'Exam updated successfully',
        data: updatedExam
      });
    } catch (error: any) {
      console.error('Update exam error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update exam',
        error: error.message
      });
    }
  }

  /**
   * Delete exam (Professor only)
   */
  static async deleteExam(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user || req.user.role !== 'professor') {
        res.status(403).json({
          success: false,
          message: 'Only professors can delete exams'
        });
        return;
      }

      const { examId } = req.params;

      // Verify professor owns this exam
      const exam = await ExamModel.findById(examId);
      if (!exam || exam.professor_id !== req.user.userId) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      await ExamModel.delete(examId);

      res.status(200).json({
        success: true,
        message: 'Exam deleted successfully'
      });
    } catch (error: any) {
      console.error('Delete exam error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete exam',
        error: error.message
      });
    }
  }
}