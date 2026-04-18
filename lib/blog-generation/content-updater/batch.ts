import fs from 'fs';
import path from 'path';

export interface BatchItem {
  type: 'topic' | 'niche';
  name: string;
}

export interface BatchConfig {
  dev_mode: boolean;
  batch_size: number;
}

export interface BatchLog {
  last_run_date: string;
  batches: Record<string, string>;
}

export interface BatchResult {
  skip: boolean;
  reason?: string;
  date: string;
  batch: BatchItem[];
  total_pending: number;
  summaries_needed: {
    weekly: boolean;
    monthly: boolean;
    yearly: boolean;
  };
}

/**
 * Shared logic to calculate the batch of topics/niches to update.
 * In Cloud mode, we might read from DB directly. 
 * For now, this helper works with the local filesystem or provided state.
 */
export function calculateBatch(
  allItems: BatchItem[],
  log: BatchLog,
  config: BatchConfig
): BatchResult {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  if (!config.dev_mode && log.last_run_date === todayStr) {
    return { 
      skip: true, 
      reason: "Already ran today and dev_mode is false.",
      date: todayStr,
      batch: [],
      total_pending: 0,
      summaries_needed: { weekly: false, monthly: false, yearly: false }
    };
  }

  // Sort by least recently updated
  const sortedItems = [...allItems].sort((a, b) => {
    const keyA = `${a.type}:${a.name}`;
    const keyB = `${b.type}:${b.name}`;
    const dateA = log.batches[keyA] || "1970-01-01";
    const dateB = log.batches[keyB] || "1970-01-01";
    return new Date(dateA).getTime() - new Date(dateB).getTime();
  });

  // Pick the batch
  const batch = sortedItems.slice(0, config.batch_size);

  // Calculate total pending AFTER this batch is processed
  const processedKeys = new Set(batch.map(item => `${item.type}:${item.name}`));
  const totalPending = sortedItems.filter(item => {
    const key = `${item.type}:${item.name}`;
    return log.batches[key] !== todayStr && !processedKeys.has(key);
  }).length;

  // Summaries logic
  const lastRunDate = log.last_run_date ? new Date(log.last_run_date) : null;
  const isMonthCrossed = lastRunDate && (today.getMonth() !== lastRunDate.getMonth() || today.getFullYear() !== lastRunDate.getFullYear());
  const isEndOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() === today.getDate();
  const isSunday = today.getDay() === 0;

  return {
    skip: false,
    date: todayStr,
    batch,
    total_pending: totalPending,
    summaries_needed: {
      weekly: isSunday,
      monthly: isEndOfMonth || isMonthCrossed,
      yearly: (today.getMonth() === 0 && today.getDate() === 1) || (lastRunDate && today.getFullYear() !== lastRunDate.getFullYear())
    }
  };
}
