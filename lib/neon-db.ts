import { Pool, QueryResult } from 'pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Missing DATABASE_URL environment variable.");
}

const globalForNeon = globalThis as unknown as { neonPool: Pool };

const createPool = () => new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
  allowExitOnIdle: true,
  ssl: {
    rejectUnauthorized: false,
  },
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
});

export const neonPool = globalForNeon.neonPool || createPool();

// Add error listener only once
if (!globalForNeon.neonPool) {
  neonPool.on('error', (err) => {
    console.error('Unexpected Neon pool error:', err);
  });
}

if (process.env.NODE_ENV !== "production") {
  globalForNeon.neonPool = neonPool;
}

export const connectWithRetry = async (retryCount = 1): Promise<any> => {
  try {
    return await neonPool.connect();
  } catch (err: any) {
    const message = err?.message || 'Unknown connection error';
    const isConnectionError = 
      message.includes('Connection terminated') || 
      message.includes('timeout') ||
      err?.code === 'ECONNRESET' ||
      err?.code === '57P01';

    if (isConnectionError && retryCount > 0) {
      console.warn(`Neon connection acquisition error, retrying... (${message})`);
      await new Promise(resolve => setTimeout(resolve, 500));
      return connectWithRetry(retryCount - 1);
    }
    
    // Ensure the error has a message before throwing
    if (!err.message) {
      err.message = message;
    }
    throw err;
  }
};

export const query = async (text: string, params?: any[], retryCount = 1): Promise<QueryResult<any>> => {
  const start = Date.now();
  try {
    const res = await neonPool.query(text, params);
    const duration = Date.now() - start;
    // console.log('executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (err: any) {
    const message = err?.message || 'Unknown query error';
    const isConnectionError = 
      message.includes('Connection terminated') || 
      message.includes('timeout') ||
      err?.code === 'ECONNRESET' ||
      err?.code === '57P01'; // admin_shutdown

    if (isConnectionError && retryCount > 0) {
      console.warn(`Neon connection error, retrying... (${message})`);
      // Optional: Small delay before retry
      await new Promise(resolve => setTimeout(resolve, 500));
      return query(text, params, retryCount - 1);
    }

    // Ensure the error has a message before throwing
    if (!err.message) {
      err.message = message;
    }
    throw err;
  }
};
