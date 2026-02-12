const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    verifyEmail, 
    forgotPassword, 
    resetPassword 
} = require('../controllers/authController');

// Registration & Login
router.post('/register', register);
router.post('/login', login);

// Email Verification
router.get('/verify/:token', verifyEmail);

// Password Reset
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);

module.exports = router;