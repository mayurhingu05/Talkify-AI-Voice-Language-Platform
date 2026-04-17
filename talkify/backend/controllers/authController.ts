import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import User from '../models/User';
import { generateToken } from '../utils/jwt';
import { sendWelcomeEmail } from '../utils/email';

const buildAuthResponse = (user: any, token: string, message: string) => ({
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
export const register = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, name, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    const user = new User({
      email,
      name,
      password,
      isVerified: true
    });

    await user.save();

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email
    });

    await sendWelcomeEmail(user.email, user.name);

    res.json(buildAuthResponse(user, token, 'Account created successfully'));
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again.'
    });
  }
};

// Login with email and password
export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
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

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email
    });

    res.json(buildAuthResponse(user, token, 'Login successful!'));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again.'
    });
  }
};

// Get current user
export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user?._id).select('-password');
    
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
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Update profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, nativeLanguage, learningLanguages } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user?._id,
      {
        ...(name && { name }),
        ...(nativeLanguage && { nativeLanguage }),
        ...(learningLanguages && { learningLanguages })
      },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Logout (client-side token removal, but we can track if needed)
export const logout = async (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};
