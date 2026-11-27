import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { requestLogger } from './middleware/requestLogger.js';
import { reviewRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { reviewRouter } from './routes/reviewRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: false // Allow inline scripts/styles for CodeMirror and fonts
  }));

  // CORS configuration
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  // Body parsing with 50kb max limit
  app.use(express.json({ limit: '50kb' }));

  // Privacy-preserving request logging
  app.use(requestLogger);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'C4 Code Review Assistant',
      mockMode: process.env.MOCK_MODE === 'true' || !process.env.LLM_API_KEY,
      provider: process.env.LLM_PROVIDER || 'mock'
    });
  });

  // Review routes with rate limiting
  app.use('/api/reviews', reviewRateLimiter, reviewRouter);

  // 404 handler for undefined API routes
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint not found'
      }
    });
  });

  // Serve production client build if present
  const distPath = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(distPath)) {
    console.log(`[C4 Server] Serving static client build from ${distPath}`);
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    console.warn(`[C4 Server] Warning: client/dist directory not found at ${distPath}`);
  }

  // Global centralized error handler
  app.use(errorHandler);

  return app;
}
