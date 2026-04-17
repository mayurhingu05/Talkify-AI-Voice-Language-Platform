import axios, { AxiosError, AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('talkify_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('talkify_token');
      window.location.href = '/?auth=login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  requestOTP: (email: string, name?: string) =>
    api.post('/auth/request-otp', { email, name }),
  
  verifyOTP: (email: string, otp: string, name?: string) =>
    api.post('/auth/verify-otp', { email, otp, name }),
  
  getMe: () => api.get('/auth/me'),
  
  updateProfile: (data: Partial<{ name: string; nativeLanguage: string; learningLanguages: string[] }>) =>
    api.put('/auth/profile', data),
  
  logout: () => api.post('/auth/logout'),
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  
  getStats: () => api.get('/user/stats'),
  
  addLanguage: (language: string) =>
    api.post('/user/languages', { language }),
  
  removeLanguage: (language: string) =>
    api.delete('/user/languages', { data: { language } }),
};

// AI APIs
export const aiAPI = {
  chat: (
    message: string,
    language?: string,
    topic?: string,
    history?: { role: 'user' | 'assistant'; content: string }[]
  ) => api.post('/ai/chat', { message, language, topic, history }),
  
  getChatHistory: () => api.get('/ai/chat/history'),
  
  textToSpeech: (text: string, voice?: string, language?: string) =>
    api.post('/ai/tts', { text, voice, language }),
  
  translate: (text: string, targetLang: string, sourceLang?: string) =>
    api.post('/ai/translate', { text, targetLang, sourceLang }),
  
  speechToText: (audioFile: File) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    return api.post('/ai/stt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  getLanguages: () => api.get('/ai/languages'),
};

// Lesson APIs
export const lessonAPI = {
  getLessons: (params?: { language?: string; level?: string; category?: string }) =>
    api.get('/lessons', { params }),
  
  getLesson: (id: string) => api.get(`/lessons/${id}`),
  
  startLesson: (lessonId: string) =>
    api.post(`/lessons/${lessonId}/start`),
  
  completeLesson: (lessonId: string, score?: number, timeSpent?: number) =>
    api.post(`/lessons/${lessonId}/complete`, { score, timeSpent }),
  
  updateProgress: (lessonId: string, progress: number) =>
    api.put(`/lessons/${lessonId}/progress`, { progress }),
  
  getUserStats: () => api.get('/lessons/user/stats'),
  
  seedLessons: () => api.post('/lessons/seed'),
};

// Voice APIs
export const voiceAPI = {
  getVoices: () => api.get('/voice'),
  
  uploadVoice: (audioFile: File, name?: string, language?: string) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    if (name) formData.append('name', name);
    if (language) formData.append('language', language);
    return api.post('/voice/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  deleteVoice: (voiceId: string) =>
    api.delete(`/voice/${voiceId}`),
  
  cloneVoice: (name: string, language?: string, text?: string) =>
    api.post('/voice/clone', { name, language, text }),
  
  generateSpeech: (voiceId: string, text: string) =>
    api.post('/voice/generate', { voiceId, text }),
};

export default api;
