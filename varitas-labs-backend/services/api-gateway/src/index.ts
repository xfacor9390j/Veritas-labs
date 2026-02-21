import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { createProxyMiddleware } from 'http-proxy-middleware';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));
app.use(compression());
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api', limiter);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'API Gateway is healthy',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const EXAM_SERVICE_URL = process.env.EXAM_SERVICE_URL || 'http://localhost:3002';

// Auth proxy
app.use('/api/auth', createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': ''
  },
  onProxyReq: (_proxyReq, req, _res) => {
    console.log(`[AUTH →] ${req.method} ${req.url}`);
  },
  onProxyRes: (_proxyRes, req, _res) => {
    console.log(`[AUTH ←] ${req.method} ${req.url} ${_proxyRes.statusCode}`);
  },
  onError: (err, _req, res) => {
    console.error('[AUTH ERROR]', err.message);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Auth service error',
        error: err.message
      });
    }
  }
}));

// Exam proxy
app.use('/api/exams', createProxyMiddleware({
  target: EXAM_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/exams': ''
  },
  onProxyReq: (_proxyReq, req, _res) => {
    console.log(`[EXAM →] ${req.method} ${req.url}`);
  },
  onProxyRes: (_proxyRes, req, _res) => {
    console.log(`[EXAM ←] ${req.method} ${req.url} ${_proxyRes.statusCode}`);
  },
  onError: (err, _req, res) => {
    console.error('[EXAM ERROR]', err.message);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Exam service error',
        error: err.message
      });
    }
  }
}));

// Body parsing AFTER proxy routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Global Error:', err);
  if (!res.headersSent) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Services:`);
  console.log(`   - Auth Service: ${AUTH_SERVICE_URL}`);
  console.log(`   - Exam Service: ${EXAM_SERVICE_URL}`);
});

export default app;
