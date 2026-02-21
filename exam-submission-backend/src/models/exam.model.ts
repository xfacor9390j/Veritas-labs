import pool from '../config/database';
import { Exam } from '../types';

export class ExamModel {
  /**
   * Find exam by ID
   */
  static async findById(id: string): Promise<Exam | null> {
    const query = 'SELECT * FROM exams WHERE id = $1';
    const result = await pool.query<Exam>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find exam by exam code
   */
  static async findByExamCode(examCode: string): Promise<Exam | null> {
    const query = 'SELECT * FROM exams WHERE exam_code = $1';
    const result = await pool.query<Exam>(query, [examCode]);
    return result.rows[0] || null;
  }

  /**
   * Get exams by professor
   */
  static async getByProfessor(professorId: string): Promise<Exam[]> {
    const query = `
      SELECT * FROM exams 
      WHERE professor_id = $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query<Exam>(query, [professorId]);
    return result.rows;
  }

  /**
   * Check if exam is active
   */
  static async isActive(examId: string): Promise<boolean> {
    const query = `
      SELECT * FROM exams
      WHERE id = $1
      AND status = 'active'
      AND start_time <= CURRENT_TIMESTAMP
      AND end_time >= CURRENT_TIMESTAMP
    `;

    const result = await pool.query(query, [examId]);
    return result.rows.length > 0;
  }

  /**
   * Check if submission is late
   */
  static async isSubmissionLate(examId: string): Promise<boolean> {
    const query = 'SELECT end_time FROM exams WHERE id = $1';
    const result = await pool.query<{ end_time: Date }>(query, [examId]);
    
    if (result.rows.length === 0) return false;
    
    const endTime = new Date(result.rows[0].end_time);
    return new Date() > endTime;
  }
}
