-- =============================================================================
-- BookBridge - Student-to-Student Academic Book Reuse Marketplace
-- MySQL 8 Database Schema (14 Normalized Tables)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS bookbridge
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bookbridge;

-- 1. Colleges
CREATE TABLE IF NOT EXISTS colleges (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) DEFAULT 'Andhra Pradesh',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_college_name_city (name, city),
  INDEX idx_colleges_city (city)
) ENGINE=InnoDB;

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
  status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  college_id BIGINT NULL,
  college_name VARCHAR(180) NOT NULL,
  city VARCHAR(100) NOT NULL,
  department VARCHAR(80) NULL,
  semester VARCHAR(40) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_city (city),
  CONSTRAINT fk_users_college FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Books (common catalog metadata separated from student-owned physical copies)
-- Multiple students may list copies of the exact same ISBN.
CREATE TABLE IF NOT EXISTS books (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  author VARCHAR(180) NOT NULL,
  isbn VARCHAR(32) NULL,
  edition VARCHAR(60) NULL,
  category VARCHAR(100) NOT NULL,
  course VARCHAR(80) NULL,
  semester VARCHAR(40) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_books_title (title),
  INDEX idx_books_author (author),
  INDEX idx_books_isbn (isbn),
  INDEX idx_books_category (category)
) ENGINE=InnoDB;

-- 4. Book Listings (individual physical copies owned by students)
CREATE TABLE IF NOT EXISTS book_listings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  book_id BIGINT NOT NULL,
  seller_id BIGINT NOT NULL,
  `condition` ENUM('LIKE_NEW', 'GOOD', 'FAIR', 'USED') NOT NULL DEFAULT 'GOOD',
  condition_notes VARCHAR(500) NULL,
  original_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  selling_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  listing_type ENUM('SELL', 'DONATE', 'EXCHANGE') NOT NULL DEFAULT 'SELL',
  status ENUM('AVAILABLE', 'RESERVED', 'SOLD', 'DONATED', 'EXCHANGED', 'REMOVED') NOT NULL DEFAULT 'AVAILABLE',
  college VARCHAR(180) NOT NULL,
  city VARCHAR(100) NOT NULL,
  image_url VARCHAR(500) NULL,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_listings_status (status),
  INDEX idx_listings_type (listing_type),
  INDEX idx_listings_city (city),
  INDEX idx_listings_price (selling_price),
  INDEX idx_listings_seller (seller_id),
  CONSTRAINT fk_listings_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  CONSTRAINT fk_listings_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Book Requests
CREATE TABLE IF NOT EXISTS book_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  listing_id BIGINT NOT NULL,
  buyer_id BIGINT NOT NULL,
  message VARCHAR(500) NULL,
  status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_requests_listing (listing_id),
  INDEX idx_requests_buyer (buyer_id),
  INDEX idx_requests_status (status),
  CONSTRAINT fk_requests_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_requests_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Exchange Requests
CREATE TABLE IF NOT EXISTS exchange_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  listing_id BIGINT NOT NULL,
  proposer_id BIGINT NOT NULL,
  offered_title VARCHAR(220) NOT NULL,
  offered_author VARCHAR(180) NULL,
  offered_condition ENUM('LIKE_NEW', 'GOOD', 'FAIR', 'USED') NOT NULL DEFAULT 'GOOD',
  notes VARCHAR(500) NULL,
  status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_exchange_listing (listing_id),
  INDEX idx_exchange_proposer (proposer_id),
  CONSTRAINT fk_exchange_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_exchange_proposer FOREIGN KEY (proposer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Wishlists
CREATE TABLE IF NOT EXISTS wishlists (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  listing_id BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wishlist_user_listing (user_id, listing_id),
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Conversations (unlocked only after request acceptance)
CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  listing_id BIGINT NOT NULL,
  buyer_id BIGINT NOT NULL,
  seller_id BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_conversation_pair (listing_id, buyer_id, seller_id),
  CONSTRAINT fk_conv_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Messages (REST-based, no WebSocket required in MVP)
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NOT NULL,
  sender_id BIGINT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_conv (conversation_id),
  CONSTRAINT fk_messages_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Transactions (tracks 48h reservation expiry & dual physical handover confirmation)
CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  listing_id BIGINT NOT NULL,
  request_id BIGINT NULL,
  buyer_id BIGINT NOT NULL,
  seller_id BIGINT NOT NULL,
  listing_type ENUM('SELL', 'DONATE', 'EXCHANGE') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('RESERVED', 'COMPLETED', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'RESERVED',
  reserved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  buyer_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  seller_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  extension_requested_by_buyer BOOLEAN NOT NULL DEFAULT FALSE,
  extension_requested_by_seller BOOLEAN NOT NULL DEFAULT FALSE,
  extension_used BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tx_status_expires (status, expires_at),
  INDEX idx_tx_buyer (buyer_id),
  INDEX idx_tx_seller (seller_id),
  CONSTRAINT fk_tx_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_request FOREIGN KEY (request_id) REFERENCES book_requests(id) ON DELETE SET NULL,
  CONSTRAINT fk_tx_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  transaction_id BIGINT NOT NULL,
  reviewer_id BIGINT NOT NULL,
  reviewee_id BIGINT NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment VARCHAR(400) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review_tx_reviewer (transaction_id, reviewer_id),
  CONSTRAINT fk_review_tx FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_reviewee FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  title VARCHAR(140) NOT NULL,
  message VARCHAR(400) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. Reports
CREATE TABLE IF NOT EXISTS reports (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  listing_id BIGINT NOT NULL,
  reporter_id BIGINT NOT NULL,
  reason VARCHAR(400) NOT NULL,
  status ENUM('OPEN', 'RESOLVED', 'DISMISSED') NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reports_status (status),
  CONSTRAINT fk_reports_listing FOREIGN KEY (listing_id) REFERENCES book_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 14. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id BIGINT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id BIGINT NULL,
  details VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_actor (actor_id),
  INDEX idx_audit_created (created_at),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
