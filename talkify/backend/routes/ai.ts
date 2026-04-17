import express from 'express';
import { body } from 'express-validator';
import {
  chatWithTutor,
  getChatHistory,
  textToSpeech,
  translate,
  speechToText,
  getLanguages
} from '../controllers/aiController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = express.Router();

// Chat with AI tutor
router.post(
  '/chat',
  optionalAuth,
  [
    body('message').notEmpty().trim(),
    body('language').optional().trim(),
    body('topic').optional().trim()
  ],
  chatWithTutor
);

// Get chat history
router.get('/chat/history', optionalAuth, getChatHistory);

// Text to speech
router.post(
  '/tts',
  [
    body('text').notEmpty().trim(),
    body('voice').optional().trim(),
    body('language').optional().trim()
  ],
  textToSpeech
);

// Translate
router.post(
  '/translate',
  [
    body('text').notEmpty().trim(),
    body('targetLang').notEmpty().trim(),
    body('sourceLang').optional().trim()
  ],
  translate
);

// Speech to text
router.post('/stt', speechToText);

// Get supported languages
router.get('/languages', getLanguages);

export default router;
