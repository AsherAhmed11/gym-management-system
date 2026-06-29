-- =====================================================
-- GYM MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Project: SY Fitness Club
-- Database: MySQL
-- =====================================================

DROP DATABASE IF EXISTS dbproject;
CREATE DATABASE dbproject;
USE dbproject;

-- =====================================================
-- TABLE 1: ADMIN
-- Stores administrator login credentials
-- =====================================================
CREATE TABLE admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE 2: TRAINER
-- Stores gym trainer information
-- =====================================================
CREATE TABLE trainer (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    salary DECIMAL(10,2),
    shift VARCHAR(50),
    experience VARCHAR(100),
    expertise VARCHAR(100),
    branch VARCHAR(100),
    hire_date DATE DEFAULT (CURRENT_DATE)
);

-- =====================================================
-- TABLE 3: PACKAGE
-- Stores membership package details
-- =====================================================
CREATE TABLE package (
    package_id INT AUTO_INCREMENT PRIMARY KEY,
    package_name VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    duration_months INT NOT NULL,
    features TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE 4: MEMBER
-- Stores gym member information
-- =====================================================
CREATE TABLE member (
    MEMBERID INT AUTO_INCREMENT PRIMARY KEY,
    FULLNAME VARCHAR(100) NOT NULL,
    EMAIL VARCHAR(100) UNIQUE NOT NULL,
    PHONE VARCHAR(15),
    ADDRESS TEXT,
    PASSWORD VARCHAR(255) NOT NULL,
    MEMBERSHIP VARCHAR(50),
    TRAINERID INT,
    package_id INT,
    registration_date DATE DEFAULT (CURRENT_DATE),
    membership_expiry DATE,
    status VARCHAR(20) DEFAULT 'active',
    FOREIGN KEY (TRAINERID) REFERENCES trainer(id) ON DELETE SET NULL,
    FOREIGN KEY (package_id) REFERENCES package(package_id) ON DELETE SET NULL
);

-- =====================================================
-- TABLE 5: ATTENDANCE
-- Tracks member check-in and check-out
-- =====================================================
CREATE TABLE attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    check_in_date DATE NOT NULL,
    check_in_time TIME NOT NULL,
    check_out_time TIME,
    FOREIGN KEY (member_id) REFERENCES member(MEMBERID) ON DELETE CASCADE
);

-- =====================================================
-- TABLE 6: PAYMENT
-- Stores payment transaction records
-- =====================================================
CREATE TABLE payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'cash',
    package_id INT,
    status VARCHAR(20) DEFAULT 'paid',
    transaction_id VARCHAR(100),
    notes TEXT,
    FOREIGN KEY (member_id) REFERENCES member(MEMBERID) ON DELETE CASCADE,
    FOREIGN KEY (package_id) REFERENCES package(package_id) ON DELETE SET NULL
);

-- =====================================================
-- TABLE 7: EQUIPMENT
-- Stores gym equipment inventory
-- =====================================================
CREATE TABLE equipment (
    equipment_id INT AUTO_INCREMENT PRIMARY KEY,
    equipment_name VARCHAR(100) NOT NULL,
    quantity INT DEFAULT 1,
    purchase_date DATE,
    condition_status VARCHAR(50) DEFAULT 'good',
    maintenance_date DATE,
    next_maintenance_date DATE,
    cost DECIMAL(10,2)
);

-- =====================================================
-- TABLE 8: FEEDBACK
-- Stores member feedback
-- =====================================================
CREATE TABLE feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    FULLNAME VARCHAR(100),
    EMAIL VARCHAR(100),
    MEMBERID INT,
    FEEDBACKTEXT TEXT,
    feedback_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    FOREIGN KEY (MEMBERID) REFERENCES member(MEMBERID) ON DELETE CASCADE
);

-- =====================================================
-- TABLE 9: CLASS_SCHEDULE (BONUS)
-- Stores gym class schedule
-- =====================================================
CREATE TABLE class_schedule (
    class_id INT AUTO_INCREMENT PRIMARY KEY,
    class_name VARCHAR(100) NOT NULL,
    trainer_id INT,
    day_of_week VARCHAR(20),
    start_time TIME,
    end_time TIME,
    max_capacity INT DEFAULT 20,
    FOREIGN KEY (trainer_id) REFERENCES trainer(id) ON DELETE SET NULL
);

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Admin data
INSERT INTO admin (username, password, full_name) VALUES 
('admin123', 'securePass', 'System Administrator'),
('manager', 'manager123', 'Gym Manager');

-- Trainer data
INSERT INTO trainer (name, phone, salary, shift, experience, expertise, branch) VALUES
('Asim Yaar Khan', '0334-1234567', 45000.00, 'Morning', '5 years', 'Weight Training', 'Main Branch'),
('Khizar Ali', '0334-2234567', 38000.00, 'Evening', '3 years', 'Cardio Training', 'Main Branch'),
('Hameed Raza', '0334-3234567', 52000.00, 'Morning', '7 years', 'Strength & Diet', 'Main Branch'),
('Ali Hassan', '0334-4234567', 42000.00, 'Evening', '4 years', 'Yoga & Flexibility', 'Main Branch');

-- Package data
INSERT INTO package (package_name, price, duration_months, features) VALUES
('Premium', 7000.00, 1, 'Personal Trainer, Weight Training, Free Cardio, Free WiFi, Personal Locker, Steam Bath'),
('Standard', 5000.00, 1, 'Trainer Access, Weight Training, Free WiFi, Personal Locker'),
('Basic', 3500.00, 1, 'Weight Training Only, Free WiFi, Shared Locker');

-- Sample Member data
INSERT INTO member (FULLNAME, EMAIL, PHONE, ADDRESS, PASSWORD, MEMBERSHIP, TRAINERID, package_id, membership_expiry) VALUES
('Ahmed Khan', 'ahmed@email.com', '0300-1111111', 'Karachi', 'pass123', 'Premium', 1, 1, DATE_ADD(CURDATE(), INTERVAL 1 MONTH)),
('Sara Ali', 'sara@email.com', '0300-2222222', 'Lahore', 'pass123', 'Standard', 2, 2, DATE_ADD(CURDATE(), INTERVAL 1 MONTH)),
('Bilal Sheikh', 'bilal@email.com', '0300-3333333', 'Islamabad', 'pass123', 'Basic', NULL, 3, DATE_ADD(CURDATE(), INTERVAL 1 MONTH));

-- Equipment data
INSERT INTO equipment (equipment_name, quantity, purchase_date, condition_status, cost) VALUES
('Treadmill', 8, '2024-01-15', 'good', 150000.00),
('Bench Press', 5, '2024-01-15', 'good', 45000.00),
('Dumbbells Set', 20, '2024-01-15', 'good', 80000.00),
('Rowing Machine', 4, '2024-02-10', 'excellent', 65000.00),
('Exercise Bike', 6, '2024-02-10', 'good', 55000.00),
('Cable Machine', 3, '2024-01-15', 'good', 95000.00);

-- Sample Attendance data
INSERT INTO attendance (member_id, check_in_date, check_in_time, check_out_time) VALUES
(1, CURDATE(), '06:30:00', '08:00:00'),
(2, CURDATE(), '17:00:00', '18:30:00'),
(1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '06:45:00', '08:15:00');

-- Sample Payment data
INSERT INTO payment (member_id, amount, payment_date, payment_method, package_id, status, transaction_id) VALUES
(1, 7000.00, CURDATE(), 'card', 1, 'paid', 'TXN001'),
(2, 5000.00, CURDATE(), 'cash', 2, 'paid', 'TXN002'),
(3, 3500.00, CURDATE(), 'online', 3, 'paid', 'TXN003');

-- Sample Class Schedule
INSERT INTO class_schedule (class_name, trainer_id, day_of_week, start_time, end_time, max_capacity) VALUES
('Morning Yoga', 4, 'Monday', '07:00:00', '08:00:00', 15),
('Power Lifting', 1, 'Monday', '17:00:00', '18:30:00', 12),
('Cardio Blast', 2, 'Tuesday', '18:00:00', '19:00:00', 20),
('Strength Training', 3, 'Wednesday', '06:00:00', '07:30:00', 15),
('Evening Yoga', 4, 'Thursday', '18:30:00', '19:30:00', 15);

-- =====================================================
-- USEFUL QUERIES FOR TESTING
-- =====================================================

-- View all members with their trainer names
-- SELECT m.MEMBERID, m.FULLNAME, m.EMAIL, m.MEMBERSHIP, t.name as trainer_name 
-- FROM member m 
-- LEFT JOIN trainer t ON m.TRAINERID = t.id;

-- View payment history
-- SELECT p.payment_id, m.FULLNAME, p.amount, p.payment_date, p.payment_method, pk.package_name
-- FROM payment p
-- JOIN member m ON p.member_id = m.MEMBERID
-- LEFT JOIN package pk ON p.package_id = pk.package_id
-- ORDER BY p.payment_date DESC;

-- View attendance for today
-- SELECT a.attendance_id, m.FULLNAME, a.check_in_time, a.check_out_time
-- FROM attendance a
-- JOIN member m ON a.member_id = m.MEMBERID
-- WHERE a.check_in_date = CURDATE();

-- Monthly revenue report
-- SELECT SUM(amount) as total_revenue, COUNT(*) as total_transactions
-- FROM payment
-- WHERE MONTH(payment_date) = MONTH(CURDATE()) AND YEAR(payment_date) = YEAR(CURDATE());

-- Equipment inventory
-- SELECT * FROM equipment ORDER BY condition_status, equipment_name;

-- =====================================================
-- END OF DATABASE SCHEMA
-- =====================================================
