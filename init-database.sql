-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables (if any) to start fresh
DROP TABLE IF EXISTS monitoring_events CASCADE;
DROP TABLE IF EXISTS exam_participants CASCADE;
DROP TABLE IF EXISTS exams CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'professor', 'admin')),
    university VARCHAR(255),
    department VARCHAR(255),
    student_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create exams table
CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_code VARCHAR(8) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    professor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    max_students INTEGER DEFAULT 50,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
    auto_submit BOOLEAN DEFAULT true,
    allow_late_submission BOOLEAN DEFAULT false,
    late_submission_penalty INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create exam_participants table
CREATE TABLE exam_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT NOW(),
    submitted_at TIMESTAMP,
    status VARCHAR(50) DEFAULT 'joined' CHECK (status IN ('joined', 'in_progress', 'submitted', 'auto_submitted')),
    submission_file_path TEXT,
    grade DECIMAL(5,2),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(exam_id, student_id)
);

-- Create monitoring_events table
CREATE TABLE monitoring_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB,
    severity VARCHAR(20) DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_exams_code ON exams(exam_code);
CREATE INDEX idx_exams_professor ON exams(professor_id);
CREATE INDEX idx_exams_status ON exams(status);

CREATE INDEX idx_participants_exam ON exam_participants(exam_id);
CREATE INDEX idx_participants_student ON exam_participants(student_id);

CREATE INDEX idx_monitoring_exam ON monitoring_events(exam_id);
CREATE INDEX idx_monitoring_student ON monitoring_events(student_id);
CREATE INDEX idx_monitoring_severity ON monitoring_events(severity);
CREATE INDEX idx_monitoring_timestamp ON monitoring_events(timestamp);

-- Show created tables
\dt

SELECT 'Database initialized successfully!' as message;
