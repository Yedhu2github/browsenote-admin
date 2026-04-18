const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function updateStrategyTable() {
  const sql = `
    -- Add columns for the new configuration sections
    ALTER TABLE project_strategy 
    ADD COLUMN IF NOT EXISTS seed_generation_mode VARCHAR(50) DEFAULT 'intelligent',
    ADD COLUMN IF NOT EXISTS sprout_strategy VARCHAR(50) DEFAULT 'quality',
    ADD COLUMN IF NOT EXISTS blog_generation_mode VARCHAR(50) DEFAULT 'intelligent',
    ADD COLUMN IF NOT EXISTS blog_search_focus VARCHAR(50) DEFAULT 'agent_search',
    ADD COLUMN IF NOT EXISTS post_platforms TEXT[] DEFAULT '{X, LinkedIn}';

    -- Update default row if it exists
    UPDATE project_strategy 
    SET 
      seed_generation_mode = COALESCE(seed_generation_mode, 'intelligent'),
      sprout_strategy = COALESCE(sprout_strategy, 'quality'),
      blog_generation_mode = COALESCE(blog_generation_mode, 'intelligent'),
      blog_search_focus = COALESCE(blog_search_focus, 'agent_search'),
      post_platforms = COALESCE(post_platforms, '{X, LinkedIn}')
    WHERE id = 1;
  `;
  
  console.log('Updating project_strategy table with advanced configurations...');
  try {
    await pool.query(sql);
    console.log('Table project_strategy updated successfully.');
  } catch (error) {
    console.error('Error updating table:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

updateStrategyTable().then(() => process.exit(0));
