import { create } from 'zustand';
import type { Lesson, ChatMessage, Language, TranslationResult } from '../types';
import { aiAPI, lessonAPI, voiceAPI } from '../services/api';

interface AppState {
  // Lessons
  lessons: Lesson[];
  currentLesson: Lesson | null;
  isLoadingLessons: boolean;
  
  // Chat
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  
  // Languages
  languages: Language[];
  selectedLanguage: string | null;
  
  // Translation
  lastTranslation: TranslationResult | null;
  
  // Voice
  voices: any[];
  isRecording: boolean;
  
  // Actions
  fetchLessons: (params?: { language?: string; level?: string }) => Promise<void>;
  setCurrentLesson: (lesson: Lesson | null) => void;
  completeLesson: (lessonId: string, score?: number) => Promise<void>;
  
  sendChatMessage: (message: string, language?: string) => Promise<void>;
  fetchChatHistory: () => Promise<void>;
  clearChat: () => void;
  
  fetchLanguages: () => Promise<void>;
  setSelectedLanguage: (code: string | null) => void;
  
  translate: (text: string, targetLang: string, sourceLang?: string) => Promise<TranslationResult | null>;
  
  fetchVoices: () => Promise<void>;
  setIsRecording: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  lessons: [],
  currentLesson: null,
  isLoadingLessons: false,
  
  chatMessages: [],
  isChatLoading: false,
  
  languages: [],
  selectedLanguage: null,
  
  lastTranslation: null,
  
  voices: [],
  isRecording: false,

  fetchLessons: async (params) => {
    set({ isLoadingLessons: true });
    try {
      const response = await lessonAPI.getLessons(params);
      if (response.data.success) {
        set({ lessons: response.data.data.lessons });
      }
    } catch (error) {
      console.error('Failed to fetch lessons:', error);
    } finally {
      set({ isLoadingLessons: false });
    }
  },

  setCurrentLesson: (lesson) => set({ currentLesson: lesson }),

  completeLesson: async (lessonId, score) => {
    try {
      const response = await lessonAPI.completeLesson(lessonId, score);
      if (response.data.success) {
        // Refresh lessons to get updated progress
        await get().fetchLessons();
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
    }
  },

  sendChatMessage: async (message, language) => {
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      language,
      createdAt: new Date().toISOString(),
    };

    const prior = get().chatMessages;
    const history = prior
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-14)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    set({
      chatMessages: [...prior, userMessage],
      isChatLoading: true,
    });

    try {
      const response = await aiAPI.chat(message, language, undefined, history);
      const text = response.data?.data?.message;
      if (response.data.success && typeof text === 'string' && text.trim()) {
        const aiMessage: ChatMessage = {
          role: 'assistant',
          content: text.trim(),
          language,
          createdAt: response.data.data.timestamp,
        };
        set((state) => ({
          chatMessages: [...state.chatMessages, aiMessage],
          isChatLoading: false,
        }));
        return;
      }
      throw new Error('Invalid tutor response');
    } catch (error) {
      console.error('Failed to send message:', error);
      const fallbackMessage: ChatMessage = {
        role: 'assistant',
        content:
          'I could not reach the tutor service right now. Please try again in a moment.',
        language,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        chatMessages: [...state.chatMessages, fallbackMessage],
        isChatLoading: false,
      }));
      throw error;
    }
  },

  fetchChatHistory: async () => {
    try {
      const response = await aiAPI.getChatHistory();
      if (response.data.success) {
        set((state) => {
          if (state.isChatLoading) return state;
          return { chatMessages: response.data.data.messages || [] };
        });
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  },

  clearChat: () => set({ chatMessages: [] }),

  fetchLanguages: async () => {
    try {
      const response = await aiAPI.getLanguages();
      if (response.data.success) {
        set({ languages: response.data.data.languages });
      }
    } catch (error) {
      console.error('Failed to fetch languages:', error);
    }
  },

  setSelectedLanguage: (code) => set({ selectedLanguage: code }),

  translate: async (text, targetLang, sourceLang) => {
    try {
      const response = await aiAPI.translate(text, targetLang, sourceLang);
      if (response.data.success) {
        set({ lastTranslation: response.data.data });
        return response.data.data;
      }
    } catch (error) {
      console.error('Failed to translate:', error);
    }
    return null;
  },

  fetchVoices: async () => {
    try {
      const response = await voiceAPI.getVoices();
      if (response.data.success) {
        set({ voices: response.data.data.voices });
      }
    } catch (error) {
      console.error('Failed to fetch voices:', error);
    }
  },

  setIsRecording: (value) => set({ isRecording: value }),
}));
