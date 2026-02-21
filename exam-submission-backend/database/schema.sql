-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
    id UUID PRIMARY KEY,
    exam_id UUID NOT NULL,
    student_id UUID NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_late BOOLEAN DEFAULT FALSE,
    grade DECIMAL(5,2),
    feedback TEXT,
    graded_at TIMESTAMP,
    graded_by UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(exam_id, student_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_submissions_exam_id ON submissions(exam_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON submissions(submitted_at);

-- Add foreign key constraints (assuming users and exams tables exist)
-- ALTER TABLE submissions 
-- ADD CONSTRAINT fk_submissions_exam 
-- FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE;

-- ALTER TABLE submissions 
-- ADD CONSTRAINT fk_submissions_student 
-- FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE;

-- Example exams table (if you don't have one yet)
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY,
    exam_code VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    professor_id UUID NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    max_students INTEGER,
    auto_submit BOOLEAN DEFAULT TRUE,
    allow_late_submission BOOLEAN DEFAULT FALSE,
    late_submission_penalty INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example users table (if you don't have one yet)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example exam_participants table (if you don't have one yet)
CREATE TABLE IF NOT EXISTS exam_participants (
    id UUID PRIMARY KEY,
    exam_id UUID NOT NULL,
    student_id UUID NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'registered',
    submission_time TIMESTAMP,
    is_late BOOLEAN DEFAULT FALSE,
    UNIQUE(exam_id, student_id)
);

COMMENT ON TABLE submissions IS 'Stores student exam submissions';
COMMENT ON COLUMN submissions.file_path IS 'Path to the uploaded ZIP file';
COMMENT ON COLUMN submissions.is_late IS 'Whether submission was submitted after deadline';
COMMENT ON COLUMN submissions.grade IS 'Grade out of 100';
