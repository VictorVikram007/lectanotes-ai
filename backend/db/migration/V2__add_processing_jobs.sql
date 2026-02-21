-- V2__add_processing_jobs.sql
-- Processing job tracking for async AI pipeline
-- Created: 2026-02-21

CREATE TABLE processing_jobs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT NOT NULL UNIQUE,
  stage ENUM('uploading', 'transcribing', 'summarizing', 'complete') DEFAULT 'uploading',
  status ENUM('pending', 'processing', 'completed', 'failed', 'retrying') DEFAULT 'pending',
  progress_percentage INT DEFAULT 0,
  error_message TEXT,
  retry_count INT DEFAULT 0,
  max_retries INT DEFAULT 3,
  next_retry_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  KEY idx_lecture_id (lecture_id),
  KEY idx_status (status),
  KEY idx_stage (stage),
  KEY idx_next_retry_at (next_retry_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
