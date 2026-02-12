const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); 
const sendEmail = require('../utils/sendEmail');

// Helper to create JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' });
};
// @desc    Forgot Password
exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) return res.status(404).json({ msg: "User not found" });

  // Generate Reset Token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash and set to resetPasswordToken field
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save();

  // Create reset URL
  const resetUrl = `http://localhost:3000/resetpassword/${resetToken}`;
  const message = `You are receiving this email because you requested a password reset. \n\n ${resetUrl}`;

  try {
    await sendEmail({ email: user.email, subject: 'Password Reset Token', message });
    res.status(200).json({ msg: 'Email sent' });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.status(500).json({ msg: 'Email could not be sent' });
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/resetpassword/:resettoken
// @desc    Reset Password
// @route   PUT /api/auth/resetpassword/:resettoken
exports.resetPassword = async (req, res) => {
  // 1. Hash the token from the URL to match what's in the DB
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.resettoken)
    .digest('hex');

  // 2. Find user with valid token and check if not expired
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() }, // $gt means "Greater Than"
  });

  if (!user) {
    return res.status(400).json({ msg: 'Invalid or expired token' });
  }

  // 3. Set new password (the pre-save hook in User.js will hash this automatically)
  user.password = req.body.password;
  
  // 4. Clear the reset fields so the token can't be used again
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  res.status(200).json({ msg: 'Password reset successful' });
};

// @desc    Register User
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Create verification token
    const verificationToken = crypto.randomBytes(20).toString('hex');

    const user = new User({ 
      email, 
      password, 
      verificationToken 
    });
    
    await user.save();

    const verifyUrl = `http://localhost:${process.env.PORT || 5000}/api/auth/verify/${verificationToken}`;
    const message = `Please verify your email: \n\n ${verifyUrl}`;
    
    await sendEmail({ email: user.email, subject: 'Confirm Registration', message });

    res.status(201).json({ msg: 'Registered! Please check your email to verify.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc    Verify Email
// @route   GET /api/auth/verify/:token
exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });

    if (!user) {
      return res.status(400).json({ msg: 'Invalid or expired verification token' });
    }

    user.isVerified = true;
    user.verificationToken = undefined; // Remove token once verified
    await user.save();

    res.status(200).json({ msg: 'Email verified successfully! You can now login.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc    Login User
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    // 2. Check if email is verified
    if (!user.isVerified) {
      return res.status(401).json({ msg: 'Please verify your email before logging in' });
    }

    // 3. Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }

    // 4. Send Token
    const token = generateToken(user._id);
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};