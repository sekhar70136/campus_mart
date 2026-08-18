import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Establishes connection to MongoDB database.
 * Falls back gracefully in development when the database is unavailable so the app can still serve requests.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`[Database Warning] Connection failed: ${error.message}`);
    // In development mode, start an ephemeral in-memory MongoDB instance so the
    // app can function without requiring a locally installed MongoDB or Atlas.
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[Database Warning] Starting in-memory MongoDB for development fallback.');
      try {
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        const conn = await mongoose.connect(uri);
        console.log(`[Database] Connected to in-memory MongoDB`);
        return true;
      } catch (memErr) {
        console.error(`[Database Error] Failed to start in-memory MongoDB: ${memErr.message}`);
        return false;
      }
    }

    console.warn('[Database Warning] Continuing without database connection. Some features may be unavailable.');
    return false;
  }
};

export default connectDB;
