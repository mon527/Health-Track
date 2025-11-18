const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'healthtrack',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to the database:', err.stack);
  } else {
    console.log('Successfully connected to PostgreSQL database');
    release();
  }
});

// ==================== PATIENTS ENDPOINTS ====================

// Get all patients
app.get('/api/patients', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM patients ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// Get patient by ID
app.get('/api/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM patients WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

// Create new patient
app.post('/api/patients', async (req, res) => {
  try {
    const { name, age, gender, contact, address } = req.body;
    
    const result = await pool.query(
      'INSERT INTO patients (name, age, gender, contact, address) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, age, gender, contact, address]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

// Update patient
app.put('/api/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, age, gender, contact, address } = req.body;
    
    const result = await pool.query(
      'UPDATE patients SET name = $1, age = $2, gender = $3, contact = $4, address = $5 WHERE id = $6 RETURNING *',
      [name, age, gender, contact, address, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ error: 'Failed to update patient' });
  }
});

// Delete patient
app.delete('/api/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM patients WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ error: 'Failed to delete patient' });
  }
});

// ==================== QUEUE ENDPOINTS ====================

// Get all queue entries
app.get('/api/queue', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM queue ORDER BY timestamp ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching queue:', error);
    res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

// Add patient to queue
app.post('/api/queue', async (req, res) => {
  try {
    const { patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, status, timestamp } = req.body;
    
    const result = await pool.query(
      `INSERT INTO queue (patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, status, timestamp) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, status, timestamp]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error adding to queue:', error);
    res.status(500).json({ error: 'Failed to add to queue' });
  }
});

// Update queue entry
app.put('/api/queue/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const result = await pool.query(
      'UPDATE queue SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Queue entry not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating queue:', error);
    res.status(500).json({ error: 'Failed to update queue' });
  }
});

// Remove from queue
app.delete('/api/queue/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM queue WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Queue entry not found' });
    }
    
    res.json({ message: 'Removed from queue successfully' });
  } catch (error) {
    console.error('Error removing from queue:', error);
    res.status(500).json({ error: 'Failed to remove from queue' });
  }
});

// Clear entire queue
app.delete('/api/queue', async (req, res) => {
  try {
    await pool.query('DELETE FROM queue');
    res.json({ message: 'Queue cleared successfully' });
  } catch (error) {
    console.error('Error clearing queue:', error);
    res.status(500).json({ error: 'Failed to clear queue' });
  }
});

// ==================== VISIT LOG ENDPOINTS ====================

// Get all visit logs
app.get('/api/visitlog', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM visit_log ORDER BY visit_date DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching visit log:', error);
    res.status(500).json({ error: 'Failed to fetch visit log' });
  }
});

// Get visit logs by date range
app.get('/api/visitlog/date-range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const result = await pool.query(
      'SELECT * FROM visit_log WHERE visit_date BETWEEN $1 AND $2 ORDER BY visit_date DESC',
      [startDate, endDate]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching visit log by date range:', error);
    res.status(500).json({ error: 'Failed to fetch visit log' });
  }
});

// Add entry to visit log
app.post('/api/visitlog', async (req, res) => {
  try {
    const { patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, visit_date, status, notes } = req.body;
    
    const result = await pool.query(
      `INSERT INTO visit_log (patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, visit_date, status, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [patient_id, name, age, gender, contact, address, priority, chief_complaint, queue_number, visit_date, status, notes]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error adding to visit log:', error);
    res.status(500).json({ error: 'Failed to add to visit log' });
  }
});

// Delete visit log entry
app.delete('/api/visitlog/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM visit_log WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Visit log entry not found' });
    }
    
    res.json({ message: 'Visit log entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting visit log entry:', error);
    res.status(500).json({ error: 'Failed to delete visit log entry' });
  }
});

// ==================== STATISTICS ENDPOINTS ====================

// Get dashboard statistics
app.get('/api/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM patients) as total_patients,
        (SELECT COUNT(*) FROM queue) as queue_count,
        (SELECT COUNT(*) FROM visit_log WHERE visit_date >= $1) as today_visits,
        (SELECT COUNT(*) FROM visit_log) as total_visits
    `, [today]);
    
    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Healthtrack API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
