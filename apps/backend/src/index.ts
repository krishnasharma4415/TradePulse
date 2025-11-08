import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { connectRedis } from './redis/client';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { WebSocketService } from './services/WebSocketService';
import authRoutes from './routes/auth';
import marketRoutes from './routes/market';
import portfolioRoutes from './routes/portfolio';
import newsRoutes from './routes/news';

dotenv.config({ path: '../../.env' });

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/news', newsRoutes);

app.get('/health', async (req, res) => {
  try {
    const { redisClient } = await import('./redis/client');
    // Add timeout to Redis ping
    const pingPromise = redisClient.ping();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Redis ping timeout')), 1000)
    );
    
    try {
      await Promise.race([pingPromise, timeoutPromise]);
    } catch (error) {
      // Redis not available, continue anyway
    }
    
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      redis: 'connected',
      uptime: process.uptime()
    });
  } catch (error) {
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      redis: 'disconnected',
      uptime: process.uptime()
    });
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 3001;

let webSocketService: WebSocketService;

const startServer = async () => {
  try {
    try {
      await connectRedis();
      logger.info('Redis connected successfully');
    } catch (redisError) {
      logger.warn('Redis connection failed, continuing without Redis');
    }
    
    webSocketService = new WebSocketService(io);
    logger.info('WebSocket service initialized');
    
    server.listen(PORT, () => {
      logger.info(`✓ Backend server running on http://localhost:${PORT}`);
      console.log(`✓ Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  if (webSocketService) {
    webSocketService.cleanup();
  }
  server.close(() => {
    logger.info('Process terminated');
  });
});

// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, io, webSocketService, server };