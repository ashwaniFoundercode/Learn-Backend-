const express = require('express');
const router = express.Router();

// Import panel routes
const adminRoutes = require('./admin.routes');
const agentRoutes = require('./agent.routes');
const userRoutes = require('./user.routes');

// Mount panel routes
router.use('/admin', adminRoutes);  // Panel 1: Admin Panel (Base URL: /api/admin)
router.use('/agent', agentRoutes);  // Panel 2: Agent Panel (Base URL: /api/agent)
router.use('/user', userRoutes);    // Panel 3: User Panel  (Base URL: /api/user)

module.exports = router;
