import { MongoClient } from "mongodb";

// We use globalThis to cache the connection across Next.js HMR (Hot Module Replacement)
// while still utilizing module-scoping for Cloudflare's warm edge isolates in production.
const globalWithMongo = globalThis as unknown as {
  _mongoCachedClient: MongoClient | null;
  _mongoCachedPromise: Promise<MongoClient> | null;
};

let cachedClient: MongoClient | null = globalWithMongo._mongoCachedClient || null;
let cachedPromise: Promise<MongoClient> | null = globalWithMongo._mongoCachedPromise || null;

export async function getMongoClient() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment variables.");
  }

  // If a connection already exists in this isolate (or global dev env), reuse it instantly!
  if (cachedPromise) {
    return cachedPromise;
  }

  // Initialize a new client with strict Serverless/Edge rules
  const client = new MongoClient(uri, {
    maxPoolSize: 2,                 // Keep per-isolate pools tiny
    minPoolSize: 0,                 // CRITICAL: Must be 0 so the pool can drain when idle
    maxIdleTimeMS: 5000,            // Automatically close sockets after 5s of inactivity
    serverSelectionTimeoutMS: 5000, // Fail fast if Atlas is down
    socketTimeoutMS: 30000,
  });

  cachedClient = client;
  cachedPromise = client.connect().catch((err: any) => {
    // Clear cache on failure so the next request tries again
    cachedPromise = null;
    cachedClient = null;
    if (process.env.NODE_ENV === "development") {
      globalWithMongo._mongoCachedPromise = null;
      globalWithMongo._mongoCachedClient = null;
    }
    console.error("MongoDB Edge Connection Error:", err);
    throw err;
  });

  // Save to global in dev mode to survive HMR rebuilds
  if (process.env.NODE_ENV === "development") {
    globalWithMongo._mongoCachedClient = cachedClient;
    globalWithMongo._mongoCachedPromise = cachedPromise;
  }

  return cachedPromise;
}