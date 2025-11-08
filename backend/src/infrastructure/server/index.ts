
// backend/src/infrastructure/server/index.ts

import express from 'express';
import cors from 'cors';
import { createDbPool, testConnection } from '../db/connection';
import { runMigrations } from '../db/migrations/init';
import { runSeeds } from '../db/seeds/init';
import { setupRoutes } from './routes';

/**
 * Express Server Setup
 * Main entry point for the backend application
 */
async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3001;

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  try {
    // Initialize database
    const pool = createDbPool();
    await testConnection(pool);
    await runMigrations(pool);
    await runSeeds(pool);

    // Setup API routes
    setupRoutes(app, pool);

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 FuelEU Maritime Backend running on port ${PORT}`);
      console.log(`📊 API: http://localhost:${PORT}`);
      console.log(`💚 Health: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();