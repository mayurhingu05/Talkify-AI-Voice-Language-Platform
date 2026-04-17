"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedLessons = exports.getUserStats = exports.updateProgress = exports.completeLesson = exports.startLesson = exports.getLesson = exports.getLessons = void 0;
const Lesson_1 = __importDefault(require("../models/Lesson"));
const User_1 = __importDefault(require("../models/User"));
const UserProgress_1 = __importDefault(require("../models/UserProgress"));
const languageNames = {
    en: 'English',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    it: 'Italian',
    pt: 'Portuguese',
    ja: 'Japanese',
    ko: 'Korean',
    zh: 'Chinese',
    hi: 'Hindi',
    ar: 'Arabic',
    ru: 'Russian'
};
const buildStarterLessons = (languageCode) => {
    const label = languageNames[languageCode] || languageCode.toUpperCase();
    return [
        {
            title: `${label} Alphabet & Sounds`,
            description: `Start from scratch by learning ${label} letters and pronunciation.`,
            language: languageCode,
            level: 'beginner',
            category: 'reading',
            duration: 15,
            xpReward: 20,
            order: 1
        },
        {
            title: `${label} Greetings & Introductions`,
            description: `Learn your first conversation phrases in ${label}.`,
            language: languageCode,
            level: 'beginner',
            category: 'speaking',
            duration: 12,
            xpReward: 25,
            order: 2
        },
        {
            title: `${label} Core Vocabulary`,
            description: `Build a beginner vocabulary foundation in ${label}.`,
            language: languageCode,
            level: 'beginner',
            category: 'writing',
            duration: 18,
            xpReward: 30,
            order: 3
        }
    ];
};
// Get all lessons
const getLessons = async (req, res) => {
    try {
        const { language, level, category } = req.query;
        const query = { isActive: true };
        if (language)
            query.language = language;
        if (level)
            query.level = level;
        if (category)
            query.category = category;
        let lessons = await Lesson_1.default.find(query)
            .sort({ order: 1 })
            .lean();
        // If a selected language has no lessons yet, create a beginner starter track.
        if (lessons.length === 0 && typeof language === 'string' && (!level || level === 'beginner')) {
            const starterLessons = buildStarterLessons(language);
            await Lesson_1.default.insertMany(starterLessons);
            lessons = await Lesson_1.default.find(query).sort({ order: 1 }).lean();
        }
        // If user is authenticated, get their progress
        let lessonsWithProgress = lessons;
        if (req.user?._id) {
            const progress = await UserProgress_1.default.find({
                userId: req.user._id,
                lessonId: { $in: lessons.map((l) => l._id) }
            }).lean();
            const progressMap = new Map(progress.map((p) => [p.lessonId.toString(), p]));
            lessonsWithProgress = lessons.map((lesson) => ({
                ...lesson,
                userProgress: progressMap.get(lesson._id.toString()) || null
            }));
        }
        res.json({
            success: true,
            data: { lessons: lessonsWithProgress }
        });
    }
    catch (error) {
        console.error('Get lessons error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get lessons'
        });
    }
};
exports.getLessons = getLessons;
// Get single lesson
const getLesson = async (req, res) => {
    try {
        const { id } = req.params;
        const lesson = await Lesson_1.default.findById(id).lean();
        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found'
            });
        }
        // Get user progress if authenticated
        let userProgress = null;
        if (req.user?._id) {
            userProgress = await UserProgress_1.default.findOne({
                userId: req.user._id,
                lessonId: id
            }).lean();
        }
        res.json({
            success: true,
            data: { lesson, userProgress }
        });
    }
    catch (error) {
        console.error('Get lesson error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get lesson'
        });
    }
};
exports.getLesson = getLesson;
// Start lesson
const startLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        // Find or create progress
        let progress = await UserProgress_1.default.findOne({ userId, lessonId });
        if (!progress) {
            progress = new UserProgress_1.default({
                userId,
                lessonId,
                attempts: 1,
                lastAttemptAt: new Date()
            });
        }
        else {
            progress.attempts += 1;
            progress.lastAttemptAt = new Date();
        }
        await progress.save();
        res.json({
            success: true,
            data: { progress }
        });
    }
    catch (error) {
        console.error('Start lesson error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start lesson'
        });
    }
};
exports.startLesson = startLesson;
// Complete lesson
const completeLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const { score, timeSpent } = req.body;
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        // Get lesson details
        const lesson = await Lesson_1.default.findById(lessonId);
        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found'
            });
        }
        // Update progress
        let progress = await UserProgress_1.default.findOne({ userId, lessonId });
        if (!progress) {
            progress = new UserProgress_1.default({
                userId,
                lessonId,
                completed: true,
                progress: 100,
                score: score || 0,
                timeSpent: timeSpent || 0,
                completedAt: new Date()
            });
        }
        else {
            progress.completed = true;
            progress.progress = 100;
            progress.score = score || progress.score;
            progress.timeSpent = timeSpent || progress.timeSpent;
            progress.completedAt = new Date();
        }
        await progress.save();
        // Update user stats
        const user = await User_1.default.findById(userId);
        if (user) {
            user.totalXP += lesson.xpReward;
            // Update streak
            const today = new Date();
            const lastPractice = user.lastPracticeDate;
            if (lastPractice) {
                const diffDays = Math.floor((today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24));
                if (diffDays === 1) {
                    user.streak += 1;
                }
                else if (diffDays > 1) {
                    user.streak = 1;
                }
            }
            else {
                user.streak = 1;
            }
            user.lastPracticeDate = today;
            // Update level based on XP
            user.level = Math.floor(user.totalXP / 1000) + 1;
            await user.save();
        }
        res.json({
            success: true,
            message: 'Lesson completed!',
            data: {
                progress,
                xpEarned: lesson.xpReward,
                totalXP: user?.totalXP,
                streak: user?.streak
            }
        });
    }
    catch (error) {
        console.error('Complete lesson error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to complete lesson'
        });
    }
};
exports.completeLesson = completeLesson;
// Update lesson progress
const updateProgress = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const { progress: progressPercent } = req.body;
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        let progress = await UserProgress_1.default.findOne({ userId, lessonId });
        if (!progress) {
            progress = new UserProgress_1.default({
                userId,
                lessonId,
                progress: progressPercent
            });
        }
        else {
            progress.progress = Math.max(progress.progress, progressPercent);
        }
        await progress.save();
        res.json({
            success: true,
            data: { progress }
        });
    }
    catch (error) {
        console.error('Update progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update progress'
        });
    }
};
exports.updateProgress = updateProgress;
// Get user stats
const getUserStats = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        const user = await User_1.default.findById(userId).select('streak totalXP level lastPracticeDate');
        const completedLessons = await UserProgress_1.default.countDocuments({
            userId,
            completed: true
        });
        const totalTime = await UserProgress_1.default.aggregate([
            { $match: { userId, completed: true } },
            { $group: { _id: null, total: { $sum: '$timeSpent' } } }
        ]);
        res.json({
            success: true,
            data: {
                streak: user?.streak || 0,
                totalXP: user?.totalXP || 0,
                level: user?.level || 1,
                completedLessons,
                totalTime: totalTime[0]?.total || 0,
                lastPracticeDate: user?.lastPracticeDate
            }
        });
    }
    catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user stats'
        });
    }
};
exports.getUserStats = getUserStats;
// Seed lessons (for initial setup)
const seedLessons = async (req, res) => {
    try {
        const { language } = req.body;
        if (language && typeof language === 'string') {
            await Lesson_1.default.deleteMany({ language });
            await Lesson_1.default.insertMany(buildStarterLessons(language));
            return res.json({
                success: true,
                message: `${languageNames[language] || language.toUpperCase()} lessons seeded successfully`
            });
        }
        const lessonsData = [
            // Spanish Beginner
            {
                title: 'Spanish Greetings',
                description: 'Learn basic greetings in Spanish',
                language: 'es',
                level: 'beginner',
                category: 'speaking',
                duration: 10,
                xpReward: 20,
                order: 1
            },
            {
                title: 'Spanish Numbers 1-20',
                description: 'Master counting in Spanish',
                language: 'es',
                level: 'beginner',
                category: 'reading',
                duration: 15,
                xpReward: 25,
                order: 2
            },
            // French Beginner
            {
                title: 'French Introductions',
                description: 'Introduce yourself in French',
                language: 'fr',
                level: 'beginner',
                category: 'speaking',
                duration: 12,
                xpReward: 20,
                order: 1
            },
            // Japanese Beginner
            {
                title: 'Hiragana Basics',
                description: 'Learn the Japanese hiragana alphabet',
                language: 'ja',
                level: 'beginner',
                category: 'reading',
                duration: 20,
                xpReward: 30,
                order: 1
            }
        ];
        await Lesson_1.default.deleteMany({});
        await Lesson_1.default.insertMany(lessonsData);
        res.json({
            success: true,
            message: 'Lessons seeded successfully'
        });
    }
    catch (error) {
        console.error('Seed lessons error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to seed lessons'
        });
    }
};
exports.seedLessons = seedLessons;
//# sourceMappingURL=lessonController.js.map