import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  getMe,
  updateProfile,
  logout
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Register
router.post(
  '/register',
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters')
  ],
  register
);

// Login
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters')
  ],
  login
);

// Get current user
router.get('/me', authenticate, getMe);

// Update profile
router.put(
  '/profile',
  authenticate,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 }),
    body('nativeLanguage')
      .optional()
      .trim(),
    body('learningLanguages')
      .optional()
      .isArray()
  ],
  updateProfile
);

// Logout
router.post('/logout', authenticate, logout);

export default router;
