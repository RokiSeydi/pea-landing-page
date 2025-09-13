import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { RateLimiterMemory } from 'rate-limiter-flexible';

import telegramRoutes from './src/routes/telegram.js';
import apiRoutes from './src/routes/api.js';
import authRoutes from './src/routes/auth.js';
import { initializeTelegramBot } from './src/services/telegramService.js';
import { authenticateToken } from './src/middleware/auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 100, // Number of requests
  duration: 60, // Per 60 seconds
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting middleware
app.use(async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({ 
      error: 'Rate limit exceeded. Please try again later.' 
    });
  }
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve admin page without authentication for initial access
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API Routes
app.use('/auth', authRoutes);
app.use('/telegram', telegramRoutes);
app.use('/api', authenticateToken, apiRoutes);

// Serve admin dashboard
// app.get('/admin/*', authenticateToken, (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'admin.html'));
// });

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'Pea Patient Advocate'
  });
});

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Initialize services
async function startServer() {
  try {
    // Initialize Telegram bot
    await initializeTelegramBot();
    
    app.listen(PORT, () => {
      console.log(`🤖 Pea Patient Advocate server running on port ${PORT}`);
      console.log(`🔗 Dashboard: http://localhost:${PORT}`);
      console.log(`🔗 Admin Panel: http://localhost:${PORT}/admin`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();