"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// All routes require authentication
router.use(auth_1.authenticate);
// Get profile
router.get('/profile', userController_1.getProfile);
// Update profile
router.put('/profile', [
    (0, express_validator_1.body)('name').optional().trim().isLength({ min: 2, max: 50 }),
    (0, express_validator_1.body)('nativeLanguage').optional().trim(),
    (0, express_validator_1.body)('learningLanguages').optional().isArray(),
    (0, express_validator_1.body)('avatar').optional().trim()
], userController_1.updateProfile);
// Get stats
router.get('/stats', userController_1.getStats);
// Add language
router.post('/languages', [(0, express_validator_1.body)('language').notEmpty().trim()], userController_1.addLanguage);
// Remove language
router.delete('/languages', [(0, express_validator_1.body)('language').notEmpty().trim()], userController_1.removeLanguage);
exports.default = router;
//# sourceMappingURL=user.js.map