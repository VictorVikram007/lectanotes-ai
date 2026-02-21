-- V1__initial_schema.sql
-- LectaNotes AI: Initial database schema setup
-- Created: 2026-02-21

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  education_level ENUM('high_school', 'college', 'graduate', 'professional') 
    DEFAULT 'college',
  institution VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  KEY idx_email (email),
  KEY idx_created_at (created_at),
  KEY idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lectures (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(512) NOT NULL,
  file_size_bytes BIGINT,
  audio_duration_seconds INT,
  status ENUM('uploading', 'uploaded', 'transcribing', 'transcribed', 'summarizing', 'complete', 'failed') 
    DEFAULT 'uploading',
  title VARCHAR(255),
  course_name VARCHAR(255),
  override_education_level ENUM('high_school', 'college', 'graduate', 'professional') NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_archived BOOLEAN DEFAULT FALSE,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_user_id (user_id),
  KEY idx_status (status),
  KEY idx_created_at (created_at),
  KEY idx_is_archived (is_archived),
  FULLTEXT KEY ft_title (title),
  FULLTEXT KEY ft_course (course_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transcriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT UNIQUE NOT NULL,
  full_text LONGTEXT NOT NULL,
  language VARCHAR(50),
  whisper_model VARCHAR(50) DEFAULT 'base',
  overall_confidence_score DECIMAL(3,2),
  low_confidence_segments JSON,
  processing_time_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  KEY idx_lecture_id (lecture_id),
  FULLTEXT KEY ft_full_text (full_text)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE summaries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT UNIQUE NOT NULL,
  summary_text LONGTEXT NOT NULL,
  concepts JSON,
  outline JSON,
  cerebras_model VARCHAR(50) DEFAULT 'gpt-oss-120b',
  summary_confidence_score DECIMAL(3,2),
  processing_time_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  KEY idx_lecture_id (lecture_id),
  FULLTEXT KEY ft_summary (summary_text)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notes view: combines lecture + transcription + summary for display
CREATE VIEW notes AS
SELECT 
  l.id,
  l.user_id,
  l.title,
  l.course_name,
  l.status,
  l.created_at,
  l.file_name,
  t.full_text AS transcription_text,
  t.overall_confidence_score AS transcription_confidence,
  t.low_confidence_segments,
  s.summary_text,
  s.concepts,
  s.outline,
  s.summary_confidence_score
FROM lectures l
LEFT JOIN transcriptions t ON l.id = t.lecture_id
LEFT JOIN summaries s ON l.id = s.lecture_id
WHERE l.is_archived = FALSE;
