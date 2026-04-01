CREATE DATABASE IF NOT EXISTS online_exam_system;
USE online_exam_system;

CREATE TABLE IF NOT EXISTS Student (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS Exam (
    exam_id INT AUTO_INCREMENT PRIMARY KEY,
    exam_name VARCHAR(255) NOT NULL,
    duration INT NOT NULL -- duration in minutes
);

CREATE TABLE IF NOT EXISTS Question_Bank (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255),
    option_b VARCHAR(255),
    option_c VARCHAR(255),
    option_d VARCHAR(255),
    correct_answer VARCHAR(2), -- 'A', 'B', 'C', 'D', or 'SUBJECTIVE'
    type ENUM('MCQ', 'SUBJECTIVE') NOT NULL,
    FOREIGN KEY (exam_id) REFERENCES Exam(exam_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Answer_Sheet (
    answer_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    exam_id INT,
    question_id INT,
    answer TEXT, -- Selected option ('A', 'B', 'C', 'D') or subjective text
    FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (exam_id) REFERENCES Exam(exam_id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES Question_Bank(question_id) ON DELETE CASCADE,
    UNIQUE(student_id, exam_id, question_id) -- Prevent multiple answers for same question
);

CREATE TABLE IF NOT EXISTS Result (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    exam_id INT,
    score DECIMAL(5, 2) NOT NULL DEFAULT 0.0,
    status ENUM('PASS', 'FAIL', 'PENDING') NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (exam_id) REFERENCES Exam(exam_id) ON DELETE CASCADE,
    UNIQUE(student_id, exam_id)
);

-- Sample Data Insertion
-- Insert Sample Student (Password: password123 hashed using bcrypt)
-- We will insert via API normally, but here's a sample hash for 'password123': $2b$10$X1jR8MvL/.H/rFp0pQ16cOeE5H1S8v1Y1.1/L/.H/rFp0pQ16cOeE
INSERT IGNORE INTO Student (student_id, name, email, password) VALUES 
(1, 'John Doe', 'john@example.com', '$2y$10$Y1wH/h/y7hH.EokL/y7hH.EokL/y7hH.EokL/y7hH.EokL/y7hH.EokL'),
(2, 'Jane Smith', 'jane@example.com', '$2y$10$Y1wH/h/y7hH.EokL/y7hH.EokL/y7hH.EokL/y7hH.EokL/y7hH.EokL/y7hH.EokL');

-- Insert Sample Exam
INSERT IGNORE INTO Exam (exam_id, exam_name, duration) VALUES 
(1, 'Midterm JavaScript Evaluation', 30),
(2, 'Database Systems Final', 60);

-- Insert Sample Questions for Exam 1
INSERT IGNORE INTO Question_Bank (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, type) VALUES 
(1, 'What is the output of typeof null in JavaScript?', 'null', 'object', 'undefined', 'number', 'B', 'MCQ'),
(1, 'Which company developed JavaScript?', 'Netscape', 'Mozilla', 'Microsoft', 'Google', 'A', 'MCQ'),
(1, 'Explain closure in JavaScript.', NULL, NULL, NULL, NULL, 'SUBJECTIVE', 'SUBJECTIVE');

-- Insert Sample Questions for Exam 2
INSERT IGNORE INTO Question_Bank (exam_id, question_text, option_a, option_b, option_c, option_d, correct_answer, type) VALUES 
(2, 'Which normal form deals with partial transitive dependency?', '1NF', '2NF', '3NF', 'BCNF', 'C', 'MCQ'),
(2, 'Describe ACID properties.', NULL, NULL, NULL, NULL, 'SUBJECTIVE', 'SUBJECTIVE');
