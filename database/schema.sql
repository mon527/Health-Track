-- Healthtrack Database Schema for PostgreSQL

-- Create the database (run this separately if needed)
-- CREATE DATABASE healthtrack;

-- Connect to the database
-- \c healthtrack;

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(50),
    contact VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create queue table
CREATE TABLE IF NOT EXISTS queue (
    id BIGSERIAL PRIMARY KEY,
    patient_id BIGINT REFERENCES patients(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(50),
    contact VARCHAR(50),
    address TEXT,
    priority VARCHAR(50) NOT NULL DEFAULT 'Regular',
    chief_complaint TEXT NOT NULL,
    queue_number INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'Waiting',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create visit_log table
CREATE TABLE IF NOT EXISTS visit_log (
    id BIGSERIAL PRIMARY KEY,
    patient_id BIGINT,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(50),
    contact VARCHAR(50),
    address TEXT,
    priority VARCHAR(50),
    chief_complaint TEXT,
    queue_number INTEGER,
    visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Completed',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_queue_status ON queue(status);
CREATE INDEX IF NOT EXISTS idx_queue_priority ON queue(priority);
CREATE INDEX IF NOT EXISTS idx_queue_timestamp ON queue(timestamp);
CREATE INDEX IF NOT EXISTS idx_visit_log_date ON visit_log(visit_date);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for patients table
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data (optional)
-- INSERT INTO patients (name, age, gender, contact, address) VALUES
-- ('Juan Dela Cruz', 35, 'Male', '09171234567', 'Barangay 1, Manila'),
-- ('Maria Santos', 28, 'Female', '09181234567', 'Barangay 2, Manila');
