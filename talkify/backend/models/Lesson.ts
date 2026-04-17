import mongoose, { Document, Schema } from 'mongoose';

export interface ILesson extends Document {
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: 'reading' | 'writing' | 'listening' | 'speaking';
  duration: number;
  xpReward: number;
  content: {
    type: string;
    data: any;
  }[];
  order: number;
  isActive: boolean;
}

const LessonSchema = new Schema<ILesson>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  category: {
    type: String,
    enum: ['reading', 'writing', 'listening', 'speaking'],
    required: true
  },
  duration: {
    type: Number,
    default: 10
  },
  xpReward: {
    type: Number,
    default: 20
  },
  content: [{
    type: { type: String, enum: ['text', 'audio', 'quiz', 'speaking'] },
    data: Schema.Types.Mixed
  }],
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model<ILesson>('Lesson', LessonSchema);
