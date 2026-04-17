"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const voiceController_1 = require("../controllers/voiceController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public: UI can show setup hints without a token
router.get('/status', voiceController_1.getVoiceServiceStatus);
// Configure multer for audio uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path_1.default.join(__dirname, '..', 'uploads', 'voices'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'voice-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only audio files are allowed.'));
        }
    }
});
// All routes require authentication
router.use(auth_1.authenticate);
// Get user's voices
router.get('/', voiceController_1.getVoices);
// Upload voice sample
router.post('/upload', upload.single('audio'), [
    (0, express_validator_1.body)('name').optional().trim(),
    (0, express_validator_1.body)('language').optional().trim()
], voiceController_1.uploadVoice);
// Delete voice
router.delete('/:voiceId', voiceController_1.deleteVoice);
// Clone voice
router.post('/clone', [
    (0, express_validator_1.body)('voiceId').optional().trim(),
    (0, express_validator_1.body)('name').optional().trim(),
    (0, express_validator_1.body)('language').optional().trim(),
    (0, express_validator_1.body)('text').optional().trim()
], voiceController_1.cloneVoice);
// Generate speech
router.post('/generate', [
    (0, express_validator_1.body)('voiceId').notEmpty().trim(),
    (0, express_validator_1.body)('text').notEmpty().trim()
], voiceController_1.generateSpeech);
exports.default = router;
//# sourceMappingURL=voice.js.map