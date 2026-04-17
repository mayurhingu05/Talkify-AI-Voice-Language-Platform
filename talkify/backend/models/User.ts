import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  name: string;
  password?: string;
  avatar?: string;
  nativeLanguage: string;
  learningLanguages: string[];
  streak: number;
  totalXP: number;
  level: number;
  lastPracticeDate: Date | null;
  isVerified: boolean;
  voices: any[];
  progress: any[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  password: {
    type: String,
    select: false
  },
  avatar: {
    type: String
  },
  nativeLanguage: {
    type: String,
    default: 'English'
  },
  learningLanguages: [{
    type: String
  }],
  streak: {
    type: Number,
    default: 0
  },
  totalXP: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  lastPracticeDate: {
    type: Date,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  voices: [{
    name: String,
    audioUrl: String,
    language: String,
    elevenLabsVoiceId: String,
    createdAt: { type: Date, default: Date.now }
  }],
  progress: [{
    language: String,
    lessonsCompleted: { type: Number, default: 0 },
    totalTime: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 }
  }]
}, {
  timestamps: true
});

// Hash password before saving
(UserSchema as any).pre('save', async function(this: any, next: any) {
  if (!this.isModified('password') || !this.password) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
