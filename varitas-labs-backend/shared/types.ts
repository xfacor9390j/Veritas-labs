// Shared TypeScript types and interfaces for Varitas Labs

export enum UserRole {
  PROFESSOR = 'professor',
  STUDENT = 'student',
  ADMIN = 'admin'
}

export enum ExamStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum ParticipantStatus {
  REGISTERED = 'registered',
  ACTIVE = 'active',
  SUBMITTED = 'submitted',
  ABSENT = 'absent'
}

export enum EventSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum MonitoringEventType {
  TAB_SWITCH = 'tab_switch',
  COPY_ATTEMPT = 'copy_attempt',
  PASTE_ATTEMPT = 'paste_attempt',
  WINDOW_BLUR = 'window_blur',
  FULLSCREEN_EXIT = 'fullscreen_exit',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  NETWORK_CHANGE = 'network_change'
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  university?: string;
  department?: string;
  studentId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Exam {
  id: string;
  examCode: string;
  title: string;
  description?: string;
  professorId: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  maxStudents?: number;
  autoSubmit: boolean;
  allowLateSubmission: boolean;
  lateSubmissionPenalty: number;
  status: ExamStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExamParticipant {
  id: string;
  examId: string;
  studentId: string;
  joinedAt: Date;
  status: ParticipantStatus;
  submissionTime?: Date;
  isLate: boolean;
}

export interface ExamFile {
  id: string;
  examId: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  isStarterFile: boolean;
  isReadme: boolean;
  uploadedAt: Date;
}

export interface Submission {
  id: string;
  examId: string;
  studentId: string;
  submissionFilePath: string;
  submissionSize: number;
  submittedAt: Date;
  isLate: boolean;
  grade?: number;
  feedback?: string;
  gradedAt?: Date;
  gradedBy?: string;
}

export interface MonitoringEvent {
  id: string;
  examId: string;
  studentId: string;
  eventType: MonitoringEventType;
  eventData?: any;
  severity: EventSeverity;
  timestamp: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  university?: string;
  department?: string;
  studentId?: string;
}

export interface CreateExamData {
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  maxStudents?: number;
  autoSubmit?: boolean;
  allowLateSubmission?: boolean;
  lateSubmissionPenalty?: number;
}

export interface JoinExamData {
  examCode: string;
  studentId: string;
}

export interface SubmitExamData {
  examId: string;
  studentId: string;
  files: Express.Multer.File[];
}

export interface MonitoringEventData {
  examId: string;
  studentId: string;
  eventType: MonitoringEventType;
  eventData?: any;
  severity: EventSeverity;
}
