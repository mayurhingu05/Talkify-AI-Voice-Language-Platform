"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.updateProfile = exports.getMe = exports.login = exports.register = void 0;
const express_validator_1 = require("express-validator");
const User_1 = __importDefault(require("../models/User"));
const jwt_1 = require("../utils/jwt");
const email_1 = require("../utils/email");
const buildAuthResponse = (user, token, message) => ({
    success: true,
    message,
    data: {
        token,
        user: {
            id: user._id,
            email: user.email,
            name: user.name,
            avatar: user.avatar,
            nativeLanguage: user.nativeLanguage,
            learningLanguages: user.learningLanguages,
            streak: user.streak,
            totalXP: user.totalXP,
            level: user.level,
            voices: user.voices || [],
            progress: user.progress || []
        }
    }
});
// Register with email and password
const register = async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }
        const { email, name, password } = req.body;
        const existingUser = await User_1.default.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email is already registered'
            });
        }
        const user = new User_1.default({
            email,
            name,
            password,
            isVerified: true
        });
        await user.save();
        const token = (0, jwt_1.generateToken)({
            userId: user._id.toString(),
            email: user.email
        });
        await (0, email_1.sendWelcomeEmail)(user.email, user.name);
        res.json(buildAuthResponse(user, token, 'Account created successfully'));
    }
    catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
};
exports.register = register;
// Login with email and password
const login = async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }
        const { email, password } = req.body;
        const user = await User_1.default.findOne({ email }).select('+password');
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        const token = (0, jwt_1.generateToken)({
            userId: user._id.toString(),
            email: user.email
        });
        res.json(buildAuthResponse(user, token, 'Login successful!'));
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
};
exports.login = login;
// Get current user
const getMe = async (req, res) => {
    try {
        const user = await User_1.default.findById(req.user?._id).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar,
                    nativeLanguage: user.nativeLanguage,
                    learningLanguages: user.learningLanguages,
                    streak: user.streak,
                    totalXP: user.totalXP,
                    level: user.level,
                    lastPracticeDate: user.lastPracticeDate,
                    progress: user.progress,
                    voices: user.voices
                }
            }
        });
    }
    catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
exports.getMe = getMe;
// Update profile
const updateProfile = async (req, res) => {
    try {
        const { name, nativeLanguage, learningLanguages } = req.body;
        const user = await User_1.default.findByIdAndUpdate(req.user?._id, {
            ...(name && { name }),
            ...(nativeLanguage && { nativeLanguage }),
            ...(learningLanguages && { learningLanguages })
        }, { new: true }).select('-password');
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
            message: 'Server error'
        });
    }
};
exports.updateProfile = updateProfile;
// Logout (client-side token removal, but we can track if needed)
const logout = async (req, res) => {
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
};
exports.logout = logout;
//# sourceMappingURL=authController.js.map