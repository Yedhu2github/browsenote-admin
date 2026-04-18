const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function initTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS usage_logs (
      id SERIAL PRIMARY KEY,
      task_name VARCHAR(100) NOT NULL,
      environment VARCHAR(10) NOT NULL, -- 'cloud' or 'cli'
      tokens_input INTEGER DEFAULT 0,
      tokens_output INTEGER DEFAULT 0,
      model VARCHAR(50),
      metadata JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_usage_logs_task_name ON usage_logs(task_name);
    CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at ON usage_logs(created_at);
  `;
  
  console.log('Creating usage_logs table...');
  try {
    await pool.query(sql);
    console.log('Table usage_logs ready.');
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initTable().then(() => process.exit(0));
