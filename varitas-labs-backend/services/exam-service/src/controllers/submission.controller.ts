import { Response } from 'express';
import { AuthRequest } from '../utils/jwt';
import { SubmissionModel } from '../models/submission.model';
import { ExamModel, ParticipantModel } from '../models/exam.model';
import AdmZip = require('adm-zip');
import fs = require('fs');

export class SubmissionController {
  /**
   * Upload submission
   */
  static async uploadSubmission(req: AuthRequest, res: Response): Promise<void> {
    console.log('📥 === SUBMISSION UPLOAD START ===');
    
    try {
      const { examId, studentId } = req.body;
      const file = (req as any).file;

      console.log('Extracted data:', { examId, studentId, hasFile: !!file });

      // Validate inputs
      if (!file) {
        console.error('❌ No file in request');
        res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
        return;
      }

      if (!examId || !studentId) {
        console.error('❌ Missing examId or studentId');
        res.status(400).json({
          success: false,
          message: 'Exam ID and Student ID are required'
        });
        return;
      }

      console.log('Verifying exam exists:', examId);
      const exam = await ExamModel.findById(examId);
      
      if (!exam) {
        console.error('❌ Exam not found:', examId);
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      console.log('Checking for existing submission');
      const existingSubmission = await SubmissionModel.findByExamAndStudent(
        examId,
        studentId
      );

      if (existingSubmission) {
        console.log('Found existing submission, deleting:', existingSubmission.id);
        if (fs.existsSync(existingSubmission.file_path)) {
          fs.unlinkSync(existingSubmission.file_path);
        }
        await SubmissionModel.delete(existingSubmission.id);
      }

      const isLate = new Date() > new Date(exam.end_time);
      
      console.log('Creating submission record');
      const submission = await SubmissionModel.create({
        examId,
        studentId,
        filePath: file.path,
        fileName: file.originalname,
        fileSize: file.size,
        isLate
      });

      console.log('Marking participant as submitted');
      await ParticipantModel.markAsSubmitted(examId, studentId, isLate);

      console.log('✅ Submission uploaded successfully:', submission.id);

      res.json({
        success: true,
        message: 'Submission uploaded successfully',
        data: {
          submissionId: submission.id,
          isLate,
          submittedAt: submission.submitted_at
        }
      });
    } catch (error: any) {
      console.error('❌ ERROR IN UPLOAD SUBMISSION:');
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
      
      res.status(500).json({
        success: false,
        message: 'Failed to upload submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get submissions for an exam (Professor only)
   */
  static async getExamSubmissions(req: AuthRequest, res: Response): Promise<void> {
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

    if (req.user?.role === 'professor' && exam.professor_id !== req.user.userId) {
      res.status(403).json({
        success: false,
        message: 'You do not have permission to view these submissions'
      });
      return;
    }

    const submissions = await SubmissionModel.getByExam(examId);

    // FIX: Use SubmissionController.getFileListFromZip instead of this.getFileListFromZip
    const submissionsWithFiles = submissions.map((submission: any) => {
      const files = SubmissionController.getFileListFromZip(submission.file_path);  // ✅ Fixed
      
      return {
        id: submission.id,
        studentName: submission.student_name,
        studentEmail: submission.student_email,
        submittedAt: submission.submitted_at,
        isLate: submission.is_late,
        grade: submission.grade,
        fileSize: submission.file_size,
        files: files,
        status: submission.grade !== null && submission.grade !== undefined ? 'graded' : 
                submission.is_late ? 'late' : 'submitted'
      };
    });

    res.json({
      success: true,
      data: submissionsWithFiles
    });
  } catch (error: any) {
    console.error('❌ Error fetching submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions'
    });
  }
}

  /**
   * Download submission file
   */
  static async downloadSubmission(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { submissionId } = req.params;

      const submission = await SubmissionModel.findById(submissionId);
      if (!submission) {
        res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
        return;
      }

      const exam = await ExamModel.findById(submission.exam_id);
      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      if (req.user?.role === 'professor' && exam.professor_id !== req.user.userId) {
        res.status(403).json({
          success: false,
          message: 'You do not have permission to download this submission'
        });
        return;
      }

      if (!fs.existsSync(submission.file_path)) {
        res.status(404).json({
          success: false,
          message: 'Submission file not found'
        });
        return;
      }

      res.download(submission.file_path, submission.file_name);
    } catch (error: any) {
      console.error('❌ Error downloading submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to download submission'
      });
    }
  }

  /**
   * View a specific file from submission
   */
  static async viewFile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { submissionId } = req.params;
      const { filePath } = req.body;

      if (!filePath) {
        res.status(400).json({
          success: false,
          message: 'File path is required'
        });
        return;
      }

      const submission = await SubmissionModel.findById(submissionId);
      if (!submission) {
        res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
        return;
      }

      if (!fs.existsSync(submission.file_path)) {
        res.status(404).json({
          success: false,
          message: 'Submission file not found'
        });
        return;
      }

      const zip = new AdmZip(submission.file_path);
      const zipEntries = zip.getEntries();

      const entry = zipEntries.find((e: any) => e.entryName === filePath);
      if (!entry) {
        res.status(404).json({
          success: false,
          message: `File not found: ${filePath}`
        });
        return;
      }

      const content = entry.getData().toString('utf8');

      res.json({
        success: true,
        data: {
          path: filePath,
          content
        }
      });
    } catch (error: any) {
      console.error('❌ Error viewing file:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to view file'
      });
    }
  }

  /**
   * Get file list from ZIP
   */
  private static getFileListFromZip(zipPath: string): string[] {
    try {
      if (!fs.existsSync(zipPath)) {
        return [];
      }

      const zip = new AdmZip(zipPath);
      const zipEntries = zip.getEntries();

      return zipEntries
        .filter((entry: any) => !entry.isDirectory)
        .map((entry: any) => entry.entryName);
    } catch (error) {
      console.error('Error reading ZIP file:', error);
      return [];
    }
  }

  /**
   * Get submission statistics
   */
  static async getStatistics(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { examId } = req.params;

      const stats = await SubmissionModel.getExamStatistics(examId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('❌ Error fetching statistics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics'
      });
    }
  }

  /**
   * Update submission grade
   */
  static async updateGrade(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { submissionId } = req.params;
      const { grade, feedback } = req.body;

      if (grade === undefined) {
        res.status(400).json({
          success: false,
          message: 'Grade is required'
        });
        return;
      }

      const submission = await SubmissionModel.updateGrade(
        submissionId,
        grade,
        feedback || '',
        req.user!.userId
      );

      if (!submission) {
        res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Grade updated successfully',
        data: submission
      });
    } catch (error: any) {
      console.error('❌ Error updating grade:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update grade'
      });
    }
  }
}