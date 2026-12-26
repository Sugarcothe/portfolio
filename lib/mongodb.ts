import "server-only";
import { MongoClient, ObjectId, type Db } from "mongodb";

/**
 * The client is created lazily, on first use, so that importing this module
 * never throws. That keeps `next build` working on machines without database
 * credentials: pages that read from MongoDB fall back to empty data instead.
 */
const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

/** Database that holds blog posts and admin users. */
export const DB_NAME = process.env.MONGODB_DB || "myprofilexyz";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error("MONGODB_URI is not set"));
  }

  if (!globalForMongo._mongoClientPromise) {
    const promise = new MongoClient(uri).connect();
    globalForMongo._mongoClientPromise = promise;
    // Do not cache a failed connection: let the next request try again.
    promise.catch(() => {
      if (globalForMongo._mongoClientPromise === promise) {
        globalForMongo._mongoClientPromise = undefined;
      }
    });
  }

  return globalForMongo._mongoClientPromise;
}

/** Blog posts and admin users. */
export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(DB_NAME);
}

/**
 * Newsletter subscribers have always been stored in the database named by the
 * connection string, so they stay there to keep existing sign-ups.
 */
export async function getSubscribersDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db();
}

/** Parses a 24-character hex id. Returns null for anything else. */
export function toObjectId(value: unknown): ObjectId | null {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value) ? new ObjectId(value) : null;
}

/** Case-insensitive matching for e-mail lookups. */
export const CASE_INSENSITIVE = { locale: "en", strength: 2 } as const;
