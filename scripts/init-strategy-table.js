const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function initStrategyTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS project_strategy (
      id SERIAL PRIMARY KEY,
      product_name VARCHAR(255) DEFAULT 'Browsenote',
      product_description TEXT,
      vision TEXT,
      blog_dos TEXT[],
      blog_donts TEXT[],
      preferences JSONB DEFAULT '{}',
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Insert a default row if it doesn't exist
    INSERT INTO project_strategy (id, product_description, vision)
    SELECT 1, 'Standard description', 'Standard vision'
    WHERE NOT EXISTS (SELECT 1 FROM project_strategy WHERE id = 1);
  `;
  
  console.log('Creating project_strategy table...');
  try {
    await pool.query(sql);
    console.log('Table project_strategy ready.');
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initStrategyTable().then(() => process.exit(0));
