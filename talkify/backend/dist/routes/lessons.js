"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const lessonController_1 = require("../controllers/lessonController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Get all lessons
router.get('/', auth_1.optionalAuth, lessonController_1.getLessons);
// Get user stats (requires auth)
router.get('/user/stats', auth_1.authenticate, lessonController_1.getUserStats);
// Get single lesson
router.get('/:id', auth_1.optionalAuth, lessonController_1.getLesson);
// Start lesson (requires auth)
router.post('/:lessonId/start', auth_1.authenticate, lessonController_1.startLesson);
// Complete lesson (requires auth)
router.post('/:lessonId/complete', auth_1.authenticate, [
    (0, express_validator_1.body)('score').optional().isNumeric(),
    (0, express_validator_1.body)('timeSpent').optional().isNumeric()
], lessonController_1.completeLesson);
// Update progress (requires auth)
router.put('/:lessonId/progress', auth_1.authenticate, [(0, express_validator_1.body)('progress').isNumeric().isInt({ min: 0, max: 100 })], lessonController_1.updateProgress);
// Seed lessons (admin only - no auth for demo)
router.post('/seed', lessonController_1.seedLessons);
exports.default = router;
//# sourceMappingURL=lessons.js.map