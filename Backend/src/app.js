/**
 * Express Application Setup
 * Industry Standard: App configuration ko server listening se alag rakha jata hai.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// Initialize express app
const app = express();

// ============================================
// Global Middlewares
// ============================================
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ============================================
// Health Check / Home Route
// ============================================
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend-1 API Server is running successfully!',
    panels: {
      adminPanel: '/api/admin',
      agentPanel: '/api/agent',
      userPanel: '/api/user',
    }
  });
});

// ============================================
// 3 Panels API Routes
// ============================================
const apiRoutes = require('./routes');
app.use('/api', apiRoutes);

// ============================================
// 404 Route Not Found Handler
// ============================================
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ============================================
// Global Error Handler Middleware
// ============================================
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
