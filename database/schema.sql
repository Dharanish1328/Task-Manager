CREATE DATABASE IF NOT EXISTS ai_video_task_manager;
USE ai_video_task_manager;

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    full_name VARCHAR(100),
    role ENUM('admin', 'creator') DEFAULT 'creator',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Subjects Table
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Chapters Table
CREATE TABLE chapters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT NOT NULL,
    chapter_name VARCHAR(100) NOT NULL,
    description TEXT,
    order_index INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

-- Lessons Table
CREATE TABLE lessons (
    id INT PRIMARY KEY AUTO_INCREMENT,
    chapter_id INT NOT NULL,
    lesson_name VARCHAR(200) NOT NULL,
    description TEXT,
    duration_minutes INT,
    order_index INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- Tasks Table
CREATE TABLE tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    lesson_id INT NOT NULL,
    assigned_to INT NOT NULL,
    assigned_by INT NOT NULL,
    start_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('pending', 'in_progress', 'completed', 'overdue') DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id),
    FOREIGN KEY (assigned_by) REFERENCES users(id)
);

-- Task Stages Table (Workflow)
CREATE TABLE task_stages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    task_id INT NOT NULL,
    stage_name ENUM(
        'AI Image Creation',
        'Image Voice-over',
        'Screen Recording',
        'Screen Voice-over',
        'AI Audio Track',
        'Video Editing'
    ) NOT NULL,
    stage_status ENUM('pending', 'in_progress', 'completed', 'blocked') DEFAULT 'pending',
    notes TEXT,
    file_url VARCHAR(500),
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Reminder Logs Table
CREATE TABLE reminder_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    task_id INT NOT NULL,
    reminder_type ENUM('email', 'whatsapp', 'ivr') NOT NULL,
    sent_to VARCHAR(100) NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('sent', 'failed', 'pending') DEFAULT 'sent',
    response_message TEXT,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- File Uploads Table
CREATE TABLE file_uploads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    task_stage_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT,
    uploaded_by INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_stage_id) REFERENCES task_stages(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Insert sample data
INSERT INTO users (username, email, password_hash, phone, full_name, role) VALUES
('admin', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2c2hQrQ7SC', '+1234567890', 'System Admin', 'admin'),
('creator1', 'creator1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2c2hQrQ7SC', '+1234567891', 'John Creator', 'creator');

INSERT INTO subjects (subject_name, description, created_by) VALUES
('Artificial Intelligence', 'Introduction to AI concepts and applications', 1);

INSERT INTO chapters (subject_id, chapter_name, description, order_index) VALUES
(1, 'Introduction to AI', 'Basic concepts of Artificial Intelligence', 1);

INSERT INTO lessons (chapter_id, lesson_name, description, duration_minutes, order_index) VALUES
(1, 'What is AI?', 'Understanding Artificial Intelligence basics', 15, 1);