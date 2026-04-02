const express = require('express');
const app = express();

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Blog API is running 🚀',
    version: '1.0.0',
  });
});

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/users', require('./routes/userRoutes'));
app.use('/posts', require('./routes/postRoutes'));
app.use('/groups', require('./routes/groupRoutes'));

// 404 handler
app.all('*', (req, res, next) => {
  const AppError = require('./utils/AppError');
  next(new AppError(`Route ${req.originalUrl} not found.`, 404));
});

// Global error handler
app.use(require('./middleware/errorHandler'));

module.exports = app;
