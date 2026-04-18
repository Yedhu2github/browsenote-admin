const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

/**
 * Fetches the project strategy to be used by local CLI scripts.
 */
async function getStrategy() {
  try {
    const res = await pool.query("SELECT * FROM project_strategy WHERE id = 1");
    if (res.rows[0]) {
      console.log(JSON.stringify(res.rows[0]));
    } else {
      console.error("No strategy found in database.");
      process.exit(1);
    }
  } catch (error) {
    console.error("Failed to fetch strategy:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

getStrategy();
