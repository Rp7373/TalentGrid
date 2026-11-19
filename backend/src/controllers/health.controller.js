const { getDbStatus } = require('../config/db');

/**
 * Controller to handle API health checks
 * GET /api/health
 */
const getHealthStatus = (req, res) => {
  const dbStatus = getDbStatus();

  res.status(200).json({
    status: 'ok',
    message: 'TalentGrid API server is running smoothly',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    environment: process.env.NODE_ENV || 'development',
    database: dbStatus,
    version: '1.0.0',
  });
};

module.exports = {
  getHealthStatus,
};
