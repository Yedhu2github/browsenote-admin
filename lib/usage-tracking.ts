import { query } from './neon-db';

export interface UsageMetrics {
  task_name: string;
  environment: 'cloud' | 'cli';
  tokens_input: number;
  tokens_output: number;
  model: string;
  metadata?: Record<string, any>;
}

/**
 * Logs token usage to the Neon database.
 */
export async function logUsage(metrics: UsageMetrics) {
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
    await query(sql, [
      metrics.task_name,
      metrics.environment,
      metrics.tokens_input,
      metrics.tokens_output,
      metrics.model,
      JSON.stringify(metrics.metadata || {})
    ]);
  } catch (error) {
    console.error('Failed to log usage:', error);
    // We don't want to throw here to avoid breaking the main task
  }
}

/**
 * Middleware-like wrapper for LLM calls to automatically log usage.
 */
export async function withUsageTracking<T>(
  taskName: string,
  environment: 'cloud' | 'cli',
  fn: () => Promise<{
    result: T;
    usage: {
      tokens_input: number;
      tokens_output: number;
      model: string;
    };
    metadata?: Record<string, any>;
  }>
): Promise<T> {
  const { result, usage, metadata } = await fn();
  
  await logUsage({
    task_name: taskName,
    environment,
    tokens_input: usage.tokens_input,
    tokens_output: usage.tokens_output,
    model: usage.model,
    metadata
  });
  
  return result;
}
