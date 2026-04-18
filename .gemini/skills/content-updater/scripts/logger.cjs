const fs = require('fs');
const path = require('path');

const logPath = path.join(__dirname, '../log.json');
const runLogPath = path.join(__dirname, '../run_history.txt');

// usage: node logger.cjs <new_updates> <file_changes> <file_creations> [batch_json]
const args = process.argv.slice(2);
const newUpdates = args[0] || 0;
const fileChanges = args[1] || 0;
const fileCreations = args[2] || 0;
const batchJson = args[3];

const today = new Date().toISOString().split('T')[0];

// Update log.json if batch provided
if (batchJson) {
  try {
    const batch = JSON.parse(batchJson);
    let log = { last_run_date: "", batches: {} };
    if (fs.existsSync(logPath)) {
      log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    }
    
    batch.forEach(item => {
      log.batches[`${item.type}:${item.name}`] = today;
    });
    log.last_run_date = today;
    fs.writeFileSync(logPath, JSON.stringify(log, null, 2));
    console.log("Updated log.json successfully.");
  } catch (e) {
    console.error("Failed to update log.json:", e.message);
  }
}

const logLine = `[${today}] updated: new_updates=${newUpdates}, file_changes=${fileChanges}, file_creations=${fileCreations}\n`;
fs.appendFileSync(runLogPath, logLine);

console.log("✅ Run logged successfully.");
