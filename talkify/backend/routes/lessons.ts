import express from 'express';
import { body } from 'express-validator';
import {
  getLessons,
  getLesson,
  startLesson,
  completeLesson,
  updateProgress,
  getUserStats,
  seedLessons
} from '../controllers/lessonController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = express.Router();

// Get all lessons
router.get('/', optionalAuth, getLessons);

// Get user stats (requires auth)
router.get('/user/stats', authenticate, getUserStats);

// Seed lessons (admin / demo) — register before /:lessonId/* so paths are unambiguous
router.post('/seed', seedLessons);

// Get single lesson
router.get('/:id', optionalAuth, getLesson);

// Start lesson (requires auth)
router.post('/:lessonId/start', authenticate, startLesson);

// Complete lesson (requires auth)
router.post(
  '/:lessonId/complete',
  authenticate,
  [
    body('score').optional().isNumeric(),
    body('timeSpent').optional().isNumeric()
  ],
  completeLesson
);

// Update progress (requires auth)
router.put(
  '/:lessonId/progress',
  authenticate,
  [body('progress').isNumeric().isInt({ min: 0, max: 100 })],
  updateProgress
);

export default router;
