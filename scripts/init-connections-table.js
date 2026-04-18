const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function initConnectionsTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS social_connections (
      id SERIAL PRIMARY KEY,
      platform_id VARCHAR(50) NOT NULL UNIQUE, -- 'x', 'linkedin', 'facebook', 'instagram'
      platform_name VARCHAR(100) NOT NULL,
      status VARCHAR(20) DEFAULT 'disconnected', -- 'connected', 'disconnected', 'expired'
      access_token TEXT,
      refresh_token TEXT,
      expires_at TIMESTAMP WITH TIME ZONE,
      profile_name VARCHAR(255),
      profile_image TEXT,
      metadata JSONB DEFAULT '{}',
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Insert placeholders for supported platforms
    INSERT INTO social_connections (platform_id, platform_name)
    VALUES 
      ('x', 'X (Twitter)'),
      ('linkedin', 'LinkedIn'),
      ('facebook', 'Facebook'),
      ('instagram', 'Instagram'),
      ('threads', 'Threads')
    ON CONFLICT (platform_id) DO NOTHING;
  `;
  
  console.log('Creating social_connections table...');
  try {
    await pool.query(sql);
    console.log('Table social_connections ready.');
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initConnectionsTable().then(() => process.exit(0));
