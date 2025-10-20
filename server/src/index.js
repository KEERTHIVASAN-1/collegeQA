require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const questionRoutes = require('./routes/questions');

const app = express();

// Trust reverse proxy (needed for rate-limits on Render/Heroku)
app.set('trust proxy', 1);

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const envOrigins = process.env.CORS_ORIGIN || '*';
      const allowed = envOrigins.split(',').map((o) => o.trim());
      if (!origin || allowed.includes('*') || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(compression());
app.use(morgan('dev'));

// Basic rate limit (small, free-tier friendly)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Routes
app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);

// Not found handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err); // log server-side
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

// Mongo connection
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('Missing MONGODB_URI in environment');
  process.exit(1);
}

mongoose.set('strictQuery', true);

async function start() {
  try {
    await mongoose.connect(mongoUri, {
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
    });
    console.log('✅ Connected to MongoDB');

    // Ensure indexes exist (especially text index)
    const Question = require('./models/Question');
    await Question.syncIndexes();

    const port = process.env.PORT || 4000;
    app.listen(port, () => {
      console.log(`🚀 Server listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

start();
