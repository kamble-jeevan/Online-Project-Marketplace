const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
    signup,
    login,
    logout,
    getMe,
    updateProfile,
    forgotPassword,
    resetPassword,
    refreshToken
} = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const signupValidation = [
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];

const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
];

// Public routes
router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/refresh-token', refreshToken);

// Protected routes
router.use(protect);
router.get('/me', getMe);
router.put('/profile', updateProfile);
router.post('/logout', logout);

module.exports = router; 