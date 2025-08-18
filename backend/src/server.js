import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from '../config/database.js';
import authRoutes from '../routes/auth.js';
import subscriptionRoutes from '../routes/subscriptions.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Simple CORS - allows all origins for now
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Test routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running!' });
});

app.get('/api/test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      message: 'Backend server is running!',
      database: 'Connected',
      timestamp: result.rows[0].now
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Server running but database connection failed',
      error: error.message 
    });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Temporary database setup route - REMOVE AFTER USE
app.get('/api/setup-db', async (req, res) => {
  try {
    console.log('Starting database setup...');
    
    // Drop existing tables to recreate with proper constraints
    await pool.query('DROP TABLE IF EXISTS subscriptions CASCADE');
    await pool.query('DROP TABLE IF EXISTS categories CASCADE');
    console.log('Existing tables dropped');
    
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Users table created');

    // Create categories table with UNIQUE constraint
    await pool.query(`
      CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        color VARCHAR(7) DEFAULT '#3498db',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Categories table created');

    // Create subscriptions table
    await pool.query(`
      CREATE TABLE subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        cost DECIMAL(10,2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'INR',
        billing_cycle VARCHAR(20) NOT NULL,
        custom_cycle_days INTEGER,
        start_date DATE NOT NULL,
        next_billing_date DATE NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Subscriptions table created');

    // Insert default categories
    await pool.query(`
      INSERT INTO categories (name, color) VALUES 
      ('Entertainment', '#e74c3c'),
      ('Productivity', '#3498db'),
      ('Food Delivery', '#f39c12'),
      ('Fitness', '#2ecc71'),
      ('Music', '#9b59b6'),
      ('Storage', '#34495e'),
      ('News', '#95a5a6'),
      ('Other', '#7f8c8d')
    `);
    console.log('Categories inserted');

    console.log('Database setup completed successfully!');
    res.json({ 
      message: 'Database setup completed successfully!',
      tables: ['users', 'categories', 'subscriptions'],
      categories: 8
    });

  } catch (error) {
    console.error('Database setup error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      error: error.message,
      details: 'Check server logs for more information'
    });
  }
});





app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
