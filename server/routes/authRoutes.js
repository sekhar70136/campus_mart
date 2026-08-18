import { Router } from 'express';
import { check } from 'express-validator';
import AuthController from '../controllers/authController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// Validation Rules definitions
const registerValidation = [
  check('fullName')
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Full name must be between 2 and 50 characters')
    .trim(),
  check('email')
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail(),
  check('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  check('mobileNumber')
    .notEmpty().withMessage('Mobile number is required')
    .matches(/^[0-9]{10}$/).withMessage('Please enter a valid 10-digit mobile number')
    .trim(),
  check('rollNumber')
    .notEmpty().withMessage('Roll number is required')
    .trim(),
  check('college')
    .notEmpty().withMessage('College is required')
    .trim(),
  check('branch')
    .notEmpty().withMessage('Branch is required')
    .trim(),
  check('year')
    .notEmpty().withMessage('Academic year is required')
    .trim()
];

const loginValidation = [
  check('email')
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail(),
  check('password')
    .notEmpty().withMessage('Password is required')
];

const forgotPasswordValidation = [
  check('email')
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail()
];

const resetPasswordValidation = [
  check('password')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
];

const changePasswordValidation = [
  check('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  check('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
];

// --- API Router Registrations ---

// POST /api/auth/register
router.post('/register', registerValidation, validate, AuthController.register);

// POST /api/auth/login
router.post('/login', loginValidation, validate, AuthController.login);

// POST /api/auth/logout
router.post('/logout', AuthController.logout);

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPasswordValidation, validate, AuthController.forgotPassword);

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', resetPasswordValidation, validate, AuthController.resetPassword);

// PUT /api/auth/change-password (Protected)
router.put('/change-password', protect, changePasswordValidation, validate, AuthController.changePassword);

// GET /api/auth/me (Protected)
router.get('/me', protect, AuthController.getMe);

export default router;
