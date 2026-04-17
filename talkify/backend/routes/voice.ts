import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import {
  getVoices,
  uploadVoice,
  deleteVoice,
  cloneVoice,
  generateSpeech,
  getVoiceServiceStatus
} from '../controllers/voiceController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Public: UI can show setup hints without a token
router.get('/status', getVoiceServiceStatus);

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'voices'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'voice-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only audio files are allowed.'));
    }
  }
});

// All routes require authentication
router.use(authenticate);

// Get user's voices
router.get('/', getVoices);

// Upload voice sample
router.post(
  '/upload',
  upload.single('audio'),
  [
    body('name').optional().trim(),
    body('language').optional().trim()
  ],
  uploadVoice
);

// Delete voice
router.delete('/:voiceId', deleteVoice);

// Clone voice
router.post(
  '/clone',
  [
    body('voiceId').optional().trim(),
    body('name').optional().trim(),
    body('language').optional().trim(),
    body('text').optional().trim()
  ],
  cloneVoice
);

// Generate speech
router.post(
  '/generate',
  [
    body('voiceId').notEmpty().trim(),
    body('text').notEmpty().trim()
  ],
  generateSpeech
);

export default router;
