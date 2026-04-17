"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const aiController_1 = require("../controllers/aiController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Chat with AI tutor
router.post('/chat', auth_1.optionalAuth, [
    (0, express_validator_1.body)('message').notEmpty().trim(),
    (0, express_validator_1.body)('language').optional().trim(),
    (0, express_validator_1.body)('topic').optional().trim()
], aiController_1.chatWithTutor);
// Get chat history
router.get('/chat/history', auth_1.optionalAuth, aiController_1.getChatHistory);
// Text to speech
router.post('/tts', [
    (0, express_validator_1.body)('text').notEmpty().trim(),
    (0, express_validator_1.body)('voice').optional().trim(),
    (0, express_validator_1.body)('language').optional().trim()
], aiController_1.textToSpeech);
// Translate
router.post('/translate', [
    (0, express_validator_1.body)('text').notEmpty().trim(),
    (0, express_validator_1.body)('targetLang').notEmpty().trim(),
    (0, express_validator_1.body)('sourceLang').optional().trim()
], aiController_1.translate);
// Speech to text
router.post('/stt', aiController_1.speechToText);
// Get supported languages
router.get('/languages', aiController_1.getLanguages);
exports.default = router;
//# sourceMappingURL=ai.js.map