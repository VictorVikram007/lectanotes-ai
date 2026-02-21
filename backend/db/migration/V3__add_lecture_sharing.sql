-- V3__add_lecture_sharing.sql
-- Sharing functionality with email-based access control
-- Created: 2026-02-21

CREATE TABLE lecture_sharing (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT NOT NULL,
  shared_by_user_id INT NOT NULL,
  shared_with_email VARCHAR(255) NOT NULL,
  access_token VARCHAR(64) UNIQUE NOT NULL,
  status ENUM('pending', 'accepted', 'revoked') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP DEFAULT (DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 DAY)),
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_share (lecture_id, shared_with_email),
  KEY idx_lecture_id (lecture_id),
  KEY idx_shared_with_email (shared_with_email),
  KEY idx_access_token (access_token),
  KEY idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
