export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  nativeLanguage: string;
  learningLanguages: string[];
  streak: number;
  totalXP: number;
  level: number;
  lastPracticeDate?: string;
  voices: Voice[];
  progress: LanguageProgress[];
}

export interface Voice {
  _id?: string;
  name: string;
  audioUrl: string;
  language: string;
  elevenLabsVoiceId?: string;
  createdAt: string;
}

export interface LanguageProgress {
  language: string;
  lessonsCompleted: number;
  totalTime: number;
  accuracy: number;
}

export interface LessonContentBlock {
  type: 'text' | 'audio' | 'quiz' | 'speaking';
  data: {
    title?: string;
    body?: string;
    [key: string]: unknown;
  };
}

export interface Lesson {
  _id: string;
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: 'reading' | 'writing' | 'listening' | 'speaking';
  duration: number;
  xpReward: number;
  order: number;
  /** Rich preview / lesson material from the API */
  content?: LessonContentBlock[];
  userProgress?: UserLessonProgress;
}

export interface UserLessonProgress {
  completed: boolean;
  progress: number;
  score: number;
  timeSpent: number;
  attempts: number;
}

export interface ChatMessage {
  _id?: string;
  role: 'user' | 'assistant';
  content: string;
  language?: string;
  topic?: string;
  createdAt: string;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export interface TranslationResult {
  translatedText: string;
  detectedSourceLanguage: string;
  mock?: boolean;
}

export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}
