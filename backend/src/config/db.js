const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects to MongoDB Atlas (via MONGO_URI) or falls back to an in-memory
 * MongoDB instance in development when MONGO_URI is not configured.
 * This lets beginners run and test the full Mongoose stack immediately.
 */
const connectDB = async () => {
  const configuredUri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  const useMemoryFallback =
    !configuredUri || process.env.USE_IN_MEMORY_DB === 'true';

  if (configuredUri && process.env.USE_IN_MEMORY_DB !== 'true') {
    const conn = await mongoose.connect(configuredUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { isInMemory: false, uri: configuredUri };
  }

  if (!useMemoryFallback) {
    throw new Error('MONGO_URI is required when USE_IN_MEMORY_DB is false.');
  }

  // Lazy-load mongodb-memory-server only in development fallback mode
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  console.log(
    `MongoDB In-Memory server running at ${conn.connection.host} (configure MONGO_URI in .env for MongoDB Atlas)`
  );
  return { isInMemory: true, uri: memUri };
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
