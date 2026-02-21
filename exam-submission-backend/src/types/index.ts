export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'professor' | 'admin';
  created_at: Date;
  updated_at: Date;
}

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

export interface SubmissionFile {
  path: string;
  content: string;
  size: number;
}

export interface AuthRequest extends Express.Request {
  user?: User;
}
