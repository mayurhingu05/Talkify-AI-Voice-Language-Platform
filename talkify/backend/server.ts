import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Load env vars
dotenv.config();

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import aiRoutes from './routes/ai';
import lessonRoutes from './routes/lessons';
import voiceRoutes from './routes/voice';

const app = express();
const PORT = process.env.PORT || 5000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const allowedOrigins = new Set([frontendUrl]);
let memoryMongoServer: MongoMemoryServer | null = null;

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser tools (curl/Postman) without Origin header.
    if (!origin) return callback(null, true);

    // Allow configured frontend origin.
    if (allowedOrigins.has(origin)) return callback(null, true);

    // In local development, allow localhost on any port for Vite restarts.
    if (process.env.NODE_ENV !== 'production') {
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (isLocalhost) return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Talkify API is running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/voice', voiceRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Connect to MongoDB and start server
const startServer = async () => {
  let startedWithMemoryMongo = false;

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/talkify';
    
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);

    // Development fallback: start in-memory MongoDB so auth/features still work locally.
    if (process.env.NODE_ENV !== 'production') {
      try {
        memoryMongoServer = await MongoMemoryServer.create();
        const memoryUri = memoryMongoServer.getUri();
        await mongoose.connect(memoryUri);
        startedWithMemoryMongo = true;
        console.log('⚠️  Using in-memory MongoDB fallback (data resets on restart)');
      } catch (memoryError) {
        console.error('❌ Failed to start in-memory MongoDB fallback:', memoryError);
      }
    }
  } finally {
    app.listen(PORT, () => {
      const modeLabel = startedWithMemoryMongo
        ? 'with in-memory MongoDB'
        : mongoose.connection.readyState === 1
          ? 'with MongoDB'
          : 'without MongoDB (some features may not work)';

      console.log(`🚀 Server running on port ${PORT} (${modeLabel})`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api/health`);
    });
  }
};

startServer();

export default app;
