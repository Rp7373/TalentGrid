const mongoose = require('mongoose');

let isConnected = false;

/**
 * Connect to MongoDB using the MONGODB_URI environment variable.
 * Gracefully handles connection failures without terminating the server silently.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ [MongoDB] Warning: MONGODB_URI is not defined in environment variables. Database connection skipped.');
    return false;
  }

  // Setup connection event listeners
  mongoose.connection.on('connected', () => {
    isConnected = true;
    console.log(`✅ [MongoDB] Connected successfully to host: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error(`❌ [MongoDB] Connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('⚠️ [MongoDB] Disconnected from database.');
  });

  try {
    console.log('🔄 [MongoDB] Initiating connection...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds instead of hanging
    });
    isConnected = true;
    return true;
  } catch (error) {
    isConnected = false;
    console.error(`❌ [MongoDB] Initial connection failed: ${error.message}`);
    console.info('ℹ️ [MongoDB] The application will continue running with health monitoring.');
    return false;
  }
};

/**
 * Returns current database connection state.
 */
const getDbStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    99: 'uninitialized'
  };
  return states[mongoose.connection.readyState] || 'unknown';
};

module.exports = {
  connectDB,
  getDbStatus,
};
