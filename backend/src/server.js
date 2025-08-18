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

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
