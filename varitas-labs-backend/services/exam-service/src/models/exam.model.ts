import database from '../database';
import { v4 as uuidv4 } from 'uuid';

export interface Exam {
  id: string;
  exam_code: string;
  title: string;
  description?: string;
  professor_id: string;
  start_time: Date;
  end_time: Date;
  duration_minutes: number;
  max_students?: number;
  auto_submit: boolean;
  allow_late_submission: boolean;
  late_submission_penalty: number;
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface CreateExamData {
  title: string;
  description?: string;
  professorId: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  maxStudents?: number;
  autoSubmit?: boolean;
  allowLateSubmission?: boolean;
  lateSubmissionPenalty?: number;
}

export class ExamModel {
  /**
   * Generate unique exam code
   */
  private static generateExamCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Create a new exam
   */
  static async create(examData: CreateExamData): Promise<Exam> {
    const {
      title,
      description,
      professorId,
      startTime,
      endTime,
      durationMinutes,
      maxStudents,
      autoSubmit = true,
      allowLateSubmission = false,
      lateSubmissionPenalty = 0
    } = examData;

    const examCode = this.generateExamCode();

    const query = `
      INSERT INTO exams (
        id, exam_code, title, description, professor_id,
        start_time, end_time, duration_minutes, max_students,
        auto_submit, allow_late_submission, late_submission_penalty, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      uuidv4(),
      examCode,
      title,
      description,
      professorId,
      startTime,
      endTime,
      durationMinutes,
      maxStudents,
      autoSubmit,
      allowLateSubmission,
      lateSubmissionPenalty,
      'draft'
    ];

    const result = await database.query<Exam>(query, values);
    return result.rows[0];
  }

  /**
   * Find exam by ID
   */
  static async findById(id: string): Promise<Exam | null> {
    const query = 'SELECT * FROM exams WHERE id = $1';
    const result = await database.query<Exam>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find exam by exam code
   */
  static async findByExamCode(examCode: string): Promise<Exam | null> {
    const query = 'SELECT * FROM exams WHERE exam_code = $1';
    const result = await database.query<Exam>(query, [examCode]);
    return result.rows[0] || null;
  }

  /**
   * Get exams by professor
   */
  static async getByProfessor(
    professorId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ exams: Exam[]; total: number }> {
    const offset = (page - 1) * limit;

    const query = `
      SELECT * FROM exams 
      WHERE professor_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const countQuery = 'SELECT COUNT(*) FROM exams WHERE professor_id = $1';

    const [examsResult, countResult] = await Promise.all([
      database.query<Exam>(query, [professorId, limit, offset]),
      database.query<{ count: string }>(countQuery, [professorId])
    ]);

    return {
      exams: examsResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  /**
   * Update exam
   */
  static async update(id: string, updates: Partial<Exam>): Promise<Exam | null> {
    const allowedFields = [
      'title',
      'description',
      'start_time',
      'end_time',
      'duration_minutes',
      'max_students',
      'auto_submit',
      'allow_late_submission',
      'late_submission_penalty',
      'status'
    ];

    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    values.push(id);
    const query = `
      UPDATE exams
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await database.query<Exam>(query, values);
    return result.rows[0] || null;
  }

  /**
   * Delete exam
   */
  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM exams WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount! > 0;
  }

  /**
   * Get active exams
   */
  static async getActiveExams(): Promise<Exam[]> {
    const query = `
      SELECT * FROM exams
      WHERE status = 'active'
      AND start_time <= CURRENT_TIMESTAMP
      AND end_time >= CURRENT_TIMESTAMP
      ORDER BY start_time ASC
    `;

    const result = await database.query<Exam>(query);
    return result.rows;
  }

  /**
   * Update exam status
   */
  static async updateStatus(
    id: string,
    status: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled'
  ): Promise<Exam | null> {
    const query = `
      UPDATE exams
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await database.query<Exam>(query, [status, id]);
    return result.rows[0] || null;
  }

  /**
   * Get exam statistics
   */
  static async getStatistics(examId: string): Promise<{
    totalParticipants: number;
    activeParticipants: number;
    submittedParticipants: number;
    absentParticipants: number;
  }> {
    const query = `
      SELECT
        COUNT(*) as total_participants,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_participants,
        COUNT(CASE WHEN status = 'submitted' THEN 1 END) as submitted_participants,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_participants
      FROM exam_participants
      WHERE exam_id = $1
    `;

    const result = await database.query(query, [examId]);
    const row = result.rows[0];

    return {
      totalParticipants: parseInt(row.total_participants),
      activeParticipants: parseInt(row.active_participants),
      submittedParticipants: parseInt(row.submitted_participants),
      absentParticipants: parseInt(row.absent_participants)
    };
  }
}

export interface ExamParticipant {
  id: string;
  exam_id: string;
  student_id: string;
  joined_at: Date;
  status: 'registered' | 'active' | 'submitted' | 'absent';
  submission_time?: Date;
  is_late: boolean;
}

export class ParticipantModel {
  /**
   * Add student to exam
   */
  static async addParticipant(examId: string, studentId: string): Promise<ExamParticipant> {
    const query = `
      INSERT INTO exam_participants (id, exam_id, student_id, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [uuidv4(), examId, studentId, 'registered'];
    const result = await database.query<ExamParticipant>(query, values);
    return result.rows[0];
  }

  /**
   * Get participant by exam and student
   */
  static async findByExamAndStudent(
    examId: string,
    studentId: string
  ): Promise<ExamParticipant | null> {
    const query = 'SELECT * FROM exam_participants WHERE exam_id = $1 AND student_id = $2';
    const result = await database.query<ExamParticipant>(query, [examId, studentId]);
    return result.rows[0] || null;
  }

  /**
   * Get all participants for an exam
   */
  static async getByExam(examId: string): Promise<ExamParticipant[]> {
    const query = `
      SELECT * FROM exam_participants
      WHERE exam_id = $1
      ORDER BY joined_at ASC
    `;

    const result = await database.query<ExamParticipant>(query, [examId]);
    return result.rows;
  }

  /**
   * Update participant status
   */
  static async updateStatus(
    examId: string,
    studentId: string,
    status: 'registered' | 'active' | 'submitted' | 'absent'
  ): Promise<ExamParticipant | null> {
    const query = `
      UPDATE exam_participants
      SET status = $1
      WHERE exam_id = $2 AND student_id = $3
      RETURNING *
    `;

    const result = await database.query<ExamParticipant>(query, [status, examId, studentId]);
    return result.rows[0] || null;
  }

  /**
   * Mark as submitted
   */
  static async markAsSubmitted(
    examId: string,
    studentId: string,
    isLate: boolean = false
  ): Promise<ExamParticipant | null> {
    const query = `
      UPDATE exam_participants
      SET status = 'submitted', submission_time = CURRENT_TIMESTAMP, is_late = $1
      WHERE exam_id = $2 AND student_id = $3
      RETURNING *
    `;

    const result = await database.query<ExamParticipant>(query, [isLate, examId, studentId]);
    return result.rows[0] || null;
  }
}