const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function initPostLogsTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS social_post_logs (
      id SERIAL PRIMARY KEY,
      platform_id VARCHAR(50) NOT NULL,
      content_id VARCHAR(255), -- Reference to the blog or source content
      status VARCHAR(20) NOT NULL, -- 'success', 'failed', 'pending'
      post_id VARCHAR(255), -- The ID returned by the platform
      post_url TEXT, -- Link to the live post
      error_message TEXT,
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_social_post_logs_platform ON social_post_logs(platform_id);
    CREATE INDEX IF NOT EXISTS idx_social_post_logs_status ON social_post_logs(status);
  `;
  
  console.log('Creating social_post_logs table...');
  try {
    await pool.query(sql);
    console.log('Table social_post_logs ready.');
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initPostLogsTable().then(() => process.exit(0));
