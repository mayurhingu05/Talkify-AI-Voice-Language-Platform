"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeLanguage = exports.addLanguage = exports.getStats = exports.updateProfile = exports.getProfile = void 0;
const User_1 = __importDefault(require("../models/User"));
// Get user profile
const getProfile = async (req, res) => {
    try {
        const user = await User_1.default.findById(req.user?._id).select('-password -otp');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        res.json({
            success: true,
            data: { user }
        });
    }
    catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile'
        });
    }
};
exports.getProfile = getProfile;
// Update profile
const updateProfile = async (req, res) => {
    try {
        const { name, nativeLanguage, learningLanguages, avatar } = req.body;
        const user = await User_1.default.findByIdAndUpdate(req.user?._id, {
            ...(name && { name }),
            ...(nativeLanguage && { nativeLanguage }),
            ...(learningLanguages && { learningLanguages }),
            ...(avatar && { avatar })
        }, { new: true }).select('-password -otp');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: { user }
        });
    }
    catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
};
exports.updateProfile = updateProfile;
// Get user stats
const getStats = async (req, res) => {
    try {
        const user = await User_1.default.findById(req.user?._id).select('streak totalXP level lastPracticeDate progress');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        // Calculate weekly progress (mock)
        const weeklyProgress = [45, 60, 40, 75, 55, 80, 65];
        res.json({
            success: true,
            data: {
                streak: user.streak,
                totalXP: user.totalXP,
                level: user.level,
                lastPracticeDate: user.lastPracticeDate,
                progress: user.progress,
                weeklyProgress
            }
        });
    }
    catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get stats'
        });
    }
};
exports.getStats = getStats;
// Add learning language
const addLanguage = async (req, res) => {
    try {
        const { language } = req.body;
        if (!language) {
            return res.status(400).json({
                success: false,
                message: 'Language is required'
            });
        }
        const user = await User_1.default.findById(req.user?._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        // Check if already learning
        if (user.learningLanguages.includes(language)) {
            return res.status(400).json({
                success: false,
                message: 'Already learning this language'
            });
        }
        user.learningLanguages.push(language);
        await user.save();
        res.json({
            success: true,
            message: 'Language added successfully',
            data: { learningLanguages: user.learningLanguages }
        });
    }
    catch (error) {
        console.error('Add language error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add language'
        });
    }
};
exports.addLanguage = addLanguage;
// Remove learning language
const removeLanguage = async (req, res) => {
    try {
        const { language } = req.body;
        const user = await User_1.default.findById(req.user?._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        user.learningLanguages = user.learningLanguages.filter(l => l !== language);
        await user.save();
        res.json({
            success: true,
            message: 'Language removed successfully',
            data: { learningLanguages: user.learningLanguages }
        });
    }
    catch (error) {
        console.error('Remove language error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove language'
        });
    }
};
exports.removeLanguage = removeLanguage;
//# sourceMappingURL=userController.js.map