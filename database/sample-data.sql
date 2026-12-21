-- =============================================================================
-- BookBridge Sample Seed Data (MySQL 8)
-- Note: Do NOT use sample password hashes in production. Configure real
-- local admin credentials via APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD env vars.
-- =============================================================================

USE bookbridge;

INSERT IGNORE INTO colleges (name, city, state) VALUES
  ('Aditya Engineering College', 'Rajahmundry', 'Andhra Pradesh'),
  ('JNTU Kakinada', 'Kakinada', 'Andhra Pradesh'),
  ('Andhra University', 'Visakhapatnam', 'Andhra Pradesh'),
  ('SRKR Engineering College', 'Bhimavaram', 'Andhra Pradesh'),
  ('NIT Warangal', 'Warangal', 'Telangana');

-- Placeholder BCrypt hash corresponds to string "ChangeMe@123" for local testing only
INSERT IGNORE INTO users (name, email, password_hash, role, status, college_name, city, department, semester) VALUES
  ('Aarav Sharma', 'aarav@student.bookbridge.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'ACTIVE', 'Aditya Engineering College', 'Rajahmundry', 'CSE', '6th Semester'),
  ('Priya Reddy', 'priya@student.bookbridge.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'ACTIVE', 'JNTU Kakinada', 'Kakinada', 'ECE', '5th Semester'),
  ('Rohan Verma', 'rohan@student.bookbridge.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'ACTIVE', 'Andhra University', 'Visakhapatnam', 'Mechanical', '7th Semester'),
  ('Sneha Nair', 'sneha@student.bookbridge.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'ACTIVE', 'SRKR Engineering College', 'Bhimavaram', 'CSE', '4th Semester'),
  ('Karthik Rao', 'karthik@student.bookbridge.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'ACTIVE', 'NIT Warangal', 'Warangal', 'Civil', '8th Semester');

-- Books Catalog (separated from listings so multiple students can list the same ISBN)
INSERT INTO books (title, author, isbn, edition, category, course, semester) VALUES
  ('Introduction to Algorithms', 'Thomas H. Cormen', '9780262046305', '4th Edition', 'Computer Science', 'B.Tech CSE', '3rd Semester'),
  ('Operating System Concepts', 'Abraham Silberschatz', '9781119800361', '10th Edition', 'Computer Science', 'B.Tech CSE', '4th Semester'),
  ('Database System Concepts', 'Silberschatz & Korth', '9780078022159', '7th Edition', 'Computer Science', 'B.Tech CSE', '4th Semester'),
  ('Computer Networking: A Top-Down Approach', 'Kurose & Ross', '9780136681557', '8th Edition', 'Computer Science', 'B.Tech IT', '5th Semester'),
  ('Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', '9781259676512', '8th Edition', 'Engineering Mathematics', 'B.Tech CSE', '3rd Semester'),
  ('Higher Engineering Mathematics', 'B.S. Grewal', '9788193328491', '44th Edition', 'Engineering Mathematics', 'B.Tech Common', '1st Semester'),
  ('Digital Design & Logic Circuits', 'M. Morris Mano', '9780134549897', '6th Edition', 'Electronics', 'B.Tech ECE', '3rd Semester'),
  ('Engineering Thermodynamics', 'P.K. Nag', '9789352606429', '6th Edition', 'Mechanical Engineering', 'B.Tech ME', '3rd Semester'),
  ('Structural Analysis', 'R.C. Hibbeler', '9780134610672', '10th Edition', 'Civil Engineering', 'B.Tech CE', '5th Semester'),
  ('Java: The Complete Reference', 'Herbert Schildt', '9781260463415', '13th Edition', 'Programming', 'B.Tech CSE', '3rd Semester'),
  ('GATE Computer Science & IT Solved Papers', 'Made Easy Editorial', '9789351475514', '2026 Edition', 'Competitive Exams', 'GATE / Placements', '7th Semester'),
  ('Technical Communication: Principles & Practice', 'Meenakshi Raman', '9780199457069', '3rd Edition', 'General Academic Books', 'B.Tech Common', '2nd Semester');

-- Listings referencing books (multiple copies allowed)
INSERT INTO book_listings (book_id, seller_id, `condition`, condition_notes, original_price, selling_price, listing_type, status, college, city, image_url, description) VALUES
  (1, 1, 'GOOD', 'Clean binding, light pencil notes.', 1200.00, 450.00, 'SELL', 'AVAILABLE', 'Aditya Engineering College', 'Rajahmundry', '/images/books/algorithms.svg', 'Standard CLRS textbook for DAA.'),
  (2, 4, 'LIKE_NEW', 'Barely used, crisp pages.', 980.00, 420.00, 'SELL', 'AVAILABLE', 'SRKR Engineering College', 'Bhimavaram', '/images/books/operating-systems.svg', 'Essential OS textbook with deadlocks and memory chapters.'),
  (3, 1, 'GOOD', 'Minor edge wear on cover.', 895.00, 0.00, 'EXCHANGE', 'AVAILABLE', 'Aditya Engineering College', 'Rajahmundry', '/images/books/database-systems.svg', 'Exchange for Computer Networking or Compiler Design.'),
  (4, 2, 'LIKE_NEW', 'No highlights or pen marks.', 1150.00, 520.00, 'SELL', 'AVAILABLE', 'JNTU Kakinada', 'Kakinada', '/images/books/computer-networks.svg', 'Top-down approach to HTTP, TCP/UDP, and routing.'),
  (5, 4, 'GOOD', 'Solved notes in pencil for Units 1-2.', 1050.00, 380.00, 'SELL', 'AVAILABLE', 'SRKR Engineering College', 'Bhimavaram', '/images/books/discrete-mathematics.svg', 'Logic, graph theory, combinatorics, and recurrences.'),
  (6, 5, 'FAIR', 'Well-used, sturdy taped cover.', 850.00, 0.00, 'DONATE', 'AVAILABLE', 'NIT Warangal', 'Warangal', '/images/books/engineering-math.svg', 'Free donation for first-year students.'),
  (7, 2, 'GOOD', 'Clean diagrams and truth tables.', 760.00, 300.00, 'SELL', 'AVAILABLE', 'JNTU Kakinada', 'Kakinada', '/images/books/digital-logic.svg', 'Boolean algebra, K-maps, and Verilog intro.'),
  (8, 3, 'GOOD', 'Steam tables booklet included.', 790.00, 320.00, 'SELL', 'AVAILABLE', 'Andhra University', 'Visakhapatnam', '/images/books/thermodynamics.svg', 'Complete thermodynamics syllabus coverage.'),
  (9, 5, 'GOOD', 'Light wear along spine.', 1180.00, 460.00, 'SELL', 'AVAILABLE', 'NIT Warangal', 'Warangal', '/images/books/structural-analysis.svg', 'Trusses, shear/moment diagrams, and deflection.'),
  (10, 1, 'LIKE_NEW', 'Mint condition hardcover.', 1299.00, 550.00, 'SELL', 'AVAILABLE', 'Aditya Engineering College', 'Rajahmundry', '/images/books/java-complete.svg', 'Comprehensive Java OOP, collections, and streams.'),
  (11, 2, 'GOOD', 'Clean answer keys.', 1099.00, 400.00, 'SELL', 'AVAILABLE', 'JNTU Kakinada', 'Kakinada', '/images/books/gate-cs.svg', 'Topic-wise previous years GATE CS & IT solutions.'),
  (12, 1, 'LIKE_NEW', 'Minimal reading wear.', 540.00, 0.00, 'DONATE', 'AVAILABLE', 'Aditya Engineering College', 'Rajahmundry', '/images/books/technical-comm.svg', 'Free donation for technical writing and GD prep.');
