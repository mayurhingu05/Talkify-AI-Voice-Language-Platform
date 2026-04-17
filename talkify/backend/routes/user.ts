import express from 'express';
import { body } from 'express-validator';
import {
  getProfile,
  updateProfile,
  getStats,
  addLanguage,
  removeLanguage
} from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get profile
router.get('/profile', getProfile);

// Update profile
router.put(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 50 }),
    body('nativeLanguage').optional().trim(),
    body('learningLanguages').optional().isArray(),
    body('avatar').optional().trim()
  ],
  updateProfile
);

// Get stats
router.get('/stats', getStats);

// Add language
router.post(
  '/languages',
  [body('language').notEmpty().trim()],
  addLanguage
);

// Remove language
router.delete(
  '/languages',
  [body('language').notEmpty().trim()],
  removeLanguage
);

export default router;
