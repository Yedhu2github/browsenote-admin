const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config.json');
const logPath = path.join(__dirname, '../log.json');
const topicsDir = path.join(process.cwd(), 'blog-generation/topics');
const nicheDir = path.join(process.cwd(), 'blog-generation/niche');

let config = { dev_mode: false, batch_size: 6 };
if (fs.existsSync(configPath)) {
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

let log = { last_run_date: "", batches: {} };
if (fs.existsSync(logPath)) {
  try {
    log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
  } catch(e) {}
}

const today = new Date();
const todayStr = today.toISOString().split('T')[0];

if (!config.dev_mode && log.last_run_date === todayStr) {
  console.log(JSON.stringify({ skip: true, reason: "Already ran today and dev_mode is false." }));
  process.exit(0);
}

const getDirs = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isDirectory()) : [];

const topics = getDirs(topicsDir).map(t => ({ type: 'topic', name: t }));
const niches = getDirs(nicheDir).map(n => ({ type: 'niche', name: n }));
const allItems = [...topics, ...niches];

// Sort by least recently updated
allItems.sort((a, b) => {
  const keyA = `${a.type}:${a.name}`;
  const keyB = `${b.type}:${b.name}`;
  const dateA = log.batches[keyA] || "1970-01-01";
  const dateB = log.batches[keyB] || "1970-01-01";
  return new Date(dateA) - new Date(dateB);
});

// Pick the batch
const batch = allItems.slice(0, config.batch_size);

// Calculate total pending AFTER this batch is processed
const processedKeys = new Set(batch.map(item => `${item.type}:${item.name}`));
const totalPending = allItems.filter(item => {
  const key = `${item.type}:${item.name}`;
  return log.batches[key] !== todayStr && !processedKeys.has(key);
}).length;

// Check if month crossed or month end
const lastRunDate = log.last_run_date ? new Date(log.last_run_date) : null;
const isMonthCrossed = lastRunDate && (today.getMonth() !== lastRunDate.getMonth() || today.getFullYear() !== lastRunDate.getFullYear());
const isEndOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() === today.getDate();

// Check if it's Sunday
const currentDayOfWeek = today.getDay();
const isSunday = currentDayOfWeek === 0;

const output = {
  skip: false,
  date: todayStr,
  batch: batch,
  total_pending: totalPending,
  summaries_needed: {
    weekly: isSunday,
    monthly: isEndOfMonth || isMonthCrossed,
    yearly: today.getMonth() === 0 && today.getDate() === 1 || (lastRunDate && today.getFullYear() !== lastRunDate.getFullYear())
  }
};

// Update log for selected batch items - REMOVED, should be done by logger after success
// log.last_run_date = todayStr;
// fs.writeFileSync(logPath, JSON.stringify(log, null, 2));

console.log(JSON.stringify(output, null, 2));
