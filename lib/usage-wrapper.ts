import { logUsage } from './usage-tracking';

/**
 * A wrapper specifically for our internal task LLM calls.
 * This is designed to be used with the Google Generative AI SDK (Online)
 * or any local logic that can provide token counts.
 */
export async function trackTaskUsage<T>(
  taskName: string,
  environment: 'cloud' | 'cli',
  model: string,
  promise: Promise<T>,
  tokenCounter: (result: T) => { input: number; output: number },
  metadata?: Record<string, any>
): Promise<T> {
  const result = await promise;
  const usage = tokenCounter(result);

  await logUsage({
    task_name: taskName,
    environment,
    tokens_input: usage.input,
    tokens_output: usage.output,
    model,
    metadata
  });

  return result;
}
