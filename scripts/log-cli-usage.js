const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function logCliUsage(taskName, tokensInput, tokensOutput, model, metadata = {}) {
  const sql = `
    INSERT INTO usage_logs (
      task_name, 
      environment, 
      tokens_input, 
      tokens_output, 
      model, 
      metadata
    ) VALUES ($1, $2, $3, $4, $5, $6)
  `;
  
  try {
    await pool.query(sql, [
      taskName,
      'cli',
      parseInt(tokensInput),
      parseInt(tokensOutput),
      model,
      JSON.stringify(metadata)
    ]);
    console.log(`Usage logged for ${taskName} (CLI)`);
  } catch (error) {
    console.error('Failed to log usage:', error);
  } finally {
    await pool.end();
  }
}

const [,, taskName, tokensInput, tokensOutput, model, metadataStr] = process.argv;

if (!taskName) {
  console.error("Usage: node log-cli-usage.js <taskName> <tokensInput> <tokensOutput> <model> [metadataJson]");
  process.exit(1);
}

const metadata = metadataStr ? JSON.parse(metadataStr) : {};

logCliUsage(taskName, tokensInput, tokensOutput, model, metadata);
