import pool from './database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initializeDatabase = async () => {
  try {
    console.log('🚀 Starting database initialization...');
    
    // Test connection first
    const testResult = await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful at:', testResult.rows[0].now);
    
    // Check if schema file exists
    const schemaPath = path.join(__dirname, 'schema.sql');
    console.log('📁 Looking for schema at:', schemaPath);
    
    if (!fs.existsSync(schemaPath)) {
      throw new Error('schema.sql file not found!');
    }
    
    // Read schema file
    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('📄 Schema file loaded, size:', schema.length, 'characters');
    
    // Execute the entire schema at once
    await pool.query(schema);
    console.log('✅ Schema executed successfully!');
    
    // Verify tables were created
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('📋 Created tables:', tablesResult.rows.map(row => row.table_name));
    
    // Check categories
    const categoriesResult = await pool.query('SELECT COUNT(*) FROM categories');
    console.log('🏷️  Categories inserted:', categoriesResult.rows[0].count);
    
    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    console.error('Full error:', error);
  } finally {
    await pool.end();
  }
};

initializeDatabase();
