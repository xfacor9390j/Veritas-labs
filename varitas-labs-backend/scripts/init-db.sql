-- Varitas Labs Database Initialization Script

-- Create databases for different services
CREATE DATABASE IF NOT EXISTS varitas_db;
CREATE DATABASE IF NOT EXISTS varitas_auth;
CREATE DATABASE IF NOT EXISTS varitas_exams;
CREATE DATABASE IF NOT EXISTS varitas_submissions;
CREATE DATABASE IF NOT EXISTS varitas_monitoring;

-- Connect to main database
\c varitas_db;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (for both professors and students)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('professor', 'student', 'admin')),
    university VARCHAR(255),
    department VARCHAR(255),
    student_id VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exams table
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_code VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    professor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    max_students INTEGER,
    auto_submit BOOLEAN DEFAULT true,
    allow_late_submission BOOLEAN DEFAULT false,
    late_submission_penalty INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exam participants table
CREATE TABLE IF NOT EXISTS exam_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'registered' CHECK (status IN ('registered', 'active', 'submitted', 'absent')),
    submission_time TIMESTAMP,
    is_late BOOLEAN DEFAULT false,
    UNIQUE(exam_id, student_id)
);

-- Exam files table (starter files, README, etc.)
CREATE TABLE IF NOT EXISTS exam_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT NOT NULL,
    is_starter_file BOOLEAN DEFAULT false,
    is_readme BOOLEAN DEFAULT false,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions table
CREATE TABLE IF NOT EXISTS submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    submission_file_path TEXT NOT NULL,
    submission_size BIGINT NOT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_late BOOLEAN DEFAULT false,
    grade DECIMAL(5, 2),
    feedback TEXT,
    graded_at TIMESTAMP,
    graded_by UUID REFERENCES users(id),
    UNIQUE(exam_id, student_id)
);

-- Monitoring events table (tab switches, copy-paste attempts, etc.)
CREATE TABLE IF NOT EXISTS monitoring_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    severity VARCHAR(50) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Session tokens table
CREATE TABLE IF NOT EXISTS session_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info JSONB,
    ip_address VARCHAR(45),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_exams_code ON exams(exam_code);
CREATE INDEX idx_exams_professor ON exams(professor_id);
CREATE INDEX idx_exams_status ON exams(status);
CREATE INDEX idx_exam_participants_exam ON exam_participants(exam_id);
CREATE INDEX idx_exam_participants_student ON exam_participants(student_id);
CREATE INDEX idx_submissions_exam ON submissions(exam_id);
CREATE INDEX idx_submissions_student ON submissions(student_id);
CREATE INDEX idx_monitoring_events_exam ON monitoring_events(exam_id);
CREATE INDEX idx_monitoring_events_student ON monitoring_events(student_id);
CREATE INDEX idx_monitoring_events_timestamp ON monitoring_events(timestamp);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON exams FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample admin user (password: Admin@123)
INSERT INTO users (email, password_hash, full_name, role) 
VALUES (
    'admin@varitaslabs.com',
    '$2b$10$rJZxQKKZXqKZXqKZXqKZXOeKZXqKZXqKZXqKZXqKZXqKZXqKZXqKZ',
    'System Administrator',
    'admin'
) ON CONFLICT (email) DO NOTHING;
