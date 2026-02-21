import database from '../database';
import { v4 as uuidv4 } from 'uuid';

export interface Submission {
  id: string;
  exam_id: string;
  student_id: string;
  file_path: string;
  file_name: string;
  file_size: number;
  submitted_at: Date;
  is_late: boolean;
  grade?: number;
  feedback?: string;
  graded_at?: Date;
  graded_by?: string;
}

export interface CreateSubmissionData {
  examId: string;
  studentId: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  isLate?: boolean;
}

export class SubmissionModel {
  /**
   * Create a new submission
   */
  static async create(data: CreateSubmissionData): Promise<Submission> {
    const { examId, studentId, filePath, fileName, fileSize, isLate = false } = data;

    const query = `
      INSERT INTO submissions (
        id, exam_id, student_id, file_path, file_name, file_size, is_late
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      uuidv4(),
      examId,
      studentId,
      filePath,
      fileName,
      fileSize,
      isLate
    ];

    const result = await database.query<Submission>(query, values);
    return result.rows[0];
  }

  /**
   * Find submission by ID
   */
  static async findById(id: string): Promise<Submission | null> {
    const query = 'SELECT * FROM submissions WHERE id = $1';
    const result = await database.query<Submission>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Get submissions by exam ID
   */
  static async getByExam(examId: string): Promise<any[]> {
    const query = `
      SELECT 
        s.*,
        u.full_name as student_name, 
        u.email as student_email
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      WHERE s.exam_id = $1
      ORDER BY s.submitted_at DESC
    `;

    const result = await database.query(query, [examId]);
    return result.rows;
  }

  /**
   * Get submission by exam and student
   */
  static async findByExamAndStudent(
    examId: string,
    studentId: string
  ): Promise<Submission | null> {
    const query = `
      SELECT * FROM submissions 
      WHERE exam_id = $1 AND student_id = $2
    `;
    
    const result = await database.query<Submission>(query, [examId, studentId]);
    return result.rows[0] || null;
  }

  /**
   * Get submissions by student
   */
  static async getByStudent(studentId: string): Promise<any[]> {
    const query = `
      SELECT 
        s.*, 
        e.title as exam_title, 
        e.exam_code
      FROM submissions s
      JOIN exams e ON s.exam_id = e.id
      WHERE s.student_id = $1
      ORDER BY s.submitted_at DESC
    `;

    const result = await database.query(query, [studentId]);
    return result.rows;
  }

  /**
   * Update submission grade
   */
  static async updateGrade(
    id: string,
    grade: number,
    feedback: string,
    gradedBy: string
  ): Promise<Submission | null> {
    const query = `
      UPDATE submissions
      SET grade = $1, feedback = $2, graded_by = $3, graded_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;

    const result = await database.query<Submission>(query, [grade, feedback, gradedBy, id]);
    return result.rows[0] || null;
  }

  /**
   * Delete submission
   */
  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM submissions WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount! > 0;
  }

  /**
   * Get submission statistics for an exam
   */
  static async getExamStatistics(examId: string): Promise<{
    total: number;
    onTime: number;
    late: number;
    graded: number;
    averageGrade: number | null;
  }> {
    const query = `
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN is_late = false THEN 1 END) as on_time,
        COUNT(CASE WHEN is_late = true THEN 1 END) as late,
        COUNT(CASE WHEN grade IS NOT NULL THEN 1 END) as graded,
        AVG(grade) as average_grade
      FROM submissions
      WHERE exam_id = $1
    `;

    const result = await database.query(query, [examId]);
    const row = result.rows[0];

    return {
      total: parseInt(row.total),
      onTime: parseInt(row.on_time),
      late: parseInt(row.late),
      graded: parseInt(row.graded),
      averageGrade: row.average_grade ? parseFloat(row.average_grade) : null
    };
  }
}