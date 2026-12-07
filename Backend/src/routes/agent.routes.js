const express = require('express');
const router = express.Router();

// Controller import (Industry standard path & filename)
const {
  agentLogin,
  agentRegister,
  getAgentDashboard
} = require('../controllers/agent/agentAuth.js.js');


// Agent Panel Routes
router.post('/register', agentRegister);
router.post('/login', agentLogin);
router.get('/dashboard',  getAgentDashboard);

module.exports = router;
