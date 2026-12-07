const express = require('express');
const router = express.Router();

// Controller import (Industry standard path & filename)
const {
  userLogin,
  userRegister,
  getUserProfile
} = require('../controllers/user/userAuth.js.js');



// User Panel Routes
router.post('/register', userRegister);
router.post('/login', userLogin);
router.get('/profile',  getUserProfile);




module.exports = router;
