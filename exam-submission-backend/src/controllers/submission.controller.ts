import { Response } from 'express';
import { SubmissionModel } from '../models/submission.model';
import { ExamModel } from '../models/exam.model';
import { AuthRequest } from '../middleware/auth';
import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';

export class SubmissionController {
  /**
   * Upload submission
   */
  static async uploadSubmission(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { examId, studentId } = req.body;
      const file = req.file;

      // Validate inputs
      if (!file) {
        res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
        return;
      }

      if (!examId || !studentId) {
        res.status(400).json({
          success: false,
          message: 'Exam ID and Student ID are required'
        });
        return;
      }

      // Verify exam exists
      const exam = await ExamModel.findById(examId);
      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      // Check if already submitted
      const existingSubmission = await SubmissionModel.findByExamAndStudent(
        examId,
        studentId
      );

      if (existingSubmission) {
        // Delete old file
        if (fs.existsSync(existingSubmission.file_path)) {
          fs.unlinkSync(existingSubmission.file_path);
        }
        // Delete old submission record
        await SubmissionModel.delete(existingSubmission.id);
      }

      // Check if submission is late
      const isLate = await ExamModel.isSubmissionLate(examId);

      // Create submission record
      const submission = await SubmissionModel.create({
        examId,
        studentId,
        filePath: file.path,
        fileName: file.originalname,
        fileSize: file.size,
        isLate
      });

      console.log(`✅ Submission uploaded: ${submission.id}`);

      res.json({
        success: true,
        message: 'Submission uploaded successfully',
        data: {
          submissionId: submission.id,
          isLate,
          submittedAt: submission.submitted_at
        }
      });
    } catch (error) {
      console.error('❌ Error uploading submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload submission'
      });
    }
  }

  /**
   * Get submissions for an exam (Professor only)
   */
  static async getExamSubmissions(req: AuthRequest, res: Response): Promise<void> {
    try {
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

      if (req.user?.role === 'professor' && exam.professor_id !== req.user.id) {
        res.status(403).json({
          success: false,
          message: 'You do not have permission to view these submissions'
        });
        return;
      }

      const submissions = await SubmissionModel.getByExam(examId);

      // Add file list for each submission
      const submissionsWithFiles = submissions.map(submission => {
        const files = SubmissionController.getFileListFromZip(submission.file_path);
        
        return {
          id: submission.id,
          studentName: (submission as any).student_name,
          studentEmail: (submission as any).student_email,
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
    } catch (error) {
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

      // Check permissions
      const exam = await ExamModel.findById(submission.exam_id);
      if (!exam) {
        res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
        return;
      }

      if (req.user?.role === 'professor' && exam.professor_id !== req.user.id) {
        res.status(403).json({
          success: false,
          message: 'You do not have permission to download this submission'
        });
        return;
      }

      // Send file
      if (!fs.existsSync(submission.file_path)) {
        res.status(404).json({
          success: false,
          message: 'Submission file not found'
        });
        return;
      }

      res.download(submission.file_path, submission.file_name);
    } catch (error) {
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

      // Extract file from ZIP
      if (!fs.existsSync(submission.file_path)) {
        res.status(404).json({
          success: false,
          message: 'Submission file not found'
        });
        return;
      }

      const zip = new AdmZip(submission.file_path);
      const zipEntries = zip.getEntries();

      const entry = zipEntries.find(e => e.entryName === filePath);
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
    } catch (error) {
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
        .filter(entry => !entry.isDirectory)
        .map(entry => entry.entryName);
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
    } catch (error) {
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
        req.user!.id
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
    } catch (error) {
      console.error('❌ Error updating grade:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update grade'
      });
    }
  }
}
