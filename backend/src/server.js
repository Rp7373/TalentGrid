const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment configuration
dotenv.config();

const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize server and database connection
const startServer = () => {
  // Start HTTP server immediately so health checks and requests are handled without waiting
  const server = app.listen(PORT, HOST, () => {
    console.log(` TalentGrid Server running in [${NODE_ENV}] mode`);
    console.log(` Listening on: http://${HOST}:${PORT}`);
    console.log(` Health check: http://${HOST}:${PORT}/api/health`);
  });

  // Initiate MongoDB connection asynchronously (non-blocking)
  connectDB().catch((err) => {
    console.error(` [MongoDB] Connection error: ${err.message}`);
  });

  // Graceful shutdown handling
  const handleShutdown = (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      console.log('HTTP server closed.');
      try {
        await mongoose.connection.close();
      } catch (err) {
        console.error(`Error closing MongoDB connection: ${err.message}`);
      }
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
  });
};

startServer();
