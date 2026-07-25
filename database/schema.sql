-- ==========================================
-- Water Quality Analysis Database Schema for MySQL
-- ==========================================

CREATE DATABASE IF NOT EXISTS aquavision;
USE aquavision;

-- Drop tables if they already exist (optional for development reset)
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS lab_test_recommendations;
DROP TABLE IF EXISTS tds_estimation;
DROP TABLE IF EXISTS water_analysis;
DROP TABLE IF EXISTS uploaded_images;
DROP TABLE IF EXISTS users;

-- ==========================================
-- USERS
-- ==========================================

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(10) DEFAULT 'Active'
);

-- ==========================================
-- UPLOADED IMAGES
-- ==========================================

CREATE TABLE uploaded_images (
    image_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    image_name VARCHAR(255) NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    upload_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ==========================================
-- WATER ANALYSIS
-- ==========================================

CREATE TABLE water_analysis (
    analysis_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    image_id INT NOT NULL,
    particle_count INT DEFAULT 0,
    turbidity_score DECIMAL(5,2),
    brightness DECIMAL(6,2),
    texture_score DECIMAL(6,2),
    quality_score DECIMAL(5,2),
    classification VARCHAR(50) NOT NULL,
    confidence DECIMAL(5,2),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    analysed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (image_id) REFERENCES uploaded_images(image_id) ON DELETE CASCADE
);

-- ==========================================
-- TDS ESTIMATION
-- ==========================================

CREATE TABLE tds_estimation (
    tds_id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    estimated_tds_min INT NOT NULL,
    estimated_tds_max INT NOT NULL,
    tds_category VARCHAR(100),
    remarks VARCHAR(255),

    FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
);

-- ==========================================
-- LAB TEST RECOMMENDATIONS
-- ==========================================

CREATE TABLE lab_test_recommendations (
    recommendation_id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    test_name VARCHAR(100) NOT NULL,
    purpose TEXT,
    priority VARCHAR(20) DEFAULT 'Medium',

    FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
);

-- ==========================================
-- REPORTS
-- ==========================================

CREATE TABLE reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    analysis_id INT NOT NULL,
    report_path VARCHAR(255),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
);