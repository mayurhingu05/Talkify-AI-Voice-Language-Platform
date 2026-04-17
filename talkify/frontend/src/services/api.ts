import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';

// Allow selective handling of 401 (e.g. lesson actions) without a full-page redirect.
declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuthRedirect?: boolean;
  }
}

// In dev, prefer same-origin `/api` so Vite can proxy to the backend (see vite.config.ts).
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:5000/api');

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
    // Let the browser set multipart boundary; a manual Content-Type breaks file uploads.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const reqPath = error.config?.url || '';
    const skipAuthRedirect = Boolean((error.config as AxiosRequestConfig | undefined)?.skipAuthRedirect);
    const isAuthRoute = /\/auth\/(login|register)/.test(reqPath);
    if (error.response?.status === 401 && !isAuthRoute) {
      if (!skipAuthRedirect) {
        localStorage.removeItem('talkify_token');
        window.location.href = '/?auth=login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (email: string, name: string, password: string) =>
    api.post('/auth/register', { email, name, password }),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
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
  
  /** Returns MP3 bytes when TTS is available; otherwise JSON in the response body. */
  textToSpeech: (text: string, voice?: string, language?: string) =>
    api.post('/ai/tts', { text, voice, language }, {
      responseType: 'arraybuffer',
      validateStatus: (status) => status < 500
    }),
  
  translate: (text: string, targetLang: string, sourceLang?: string) =>
    api.post('/ai/translate', { text, targetLang, sourceLang }),
  
  speechToText: (audioFile: File) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    return api.post('/ai/stt', formData);
  },
  
  getLanguages: () => api.get('/ai/languages'),
};

// Lesson APIs
export const lessonAPI = {
  getLessons: (params?: { language?: string; level?: string; category?: string }) =>
    api.get('/lessons', { params }),
  
  getLesson: (id: string) => api.get(`/lessons/${id}`),
  
  startLesson: (lessonId: string) =>
    api.post(`/lessons/${lessonId}/start`, {}, { skipAuthRedirect: true }),
  
  completeLesson: (lessonId: string, score?: number, timeSpent?: number) =>
    api.post(`/lessons/${lessonId}/complete`, { score, timeSpent }, { skipAuthRedirect: true }),
  
  updateProgress: (lessonId: string, progress: number) =>
    api.put(`/lessons/${lessonId}/progress`, { progress }, { skipAuthRedirect: true }),
  
  getUserStats: () => api.get('/lessons/user/stats'),
  
  seedLessons: (language?: string) => api.post('/lessons/seed', language ? { language } : {}),
};

// Voice APIs
export const voiceAPI = {
  getStatus: () => api.get('/voice/status'),

  getVoices: () => api.get('/voice'),
  
  uploadVoice: (audioFile: File, name?: string, language?: string) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    if (name) formData.append('name', name);
    if (language) formData.append('language', language);
    return api.post('/voice/upload', formData, { skipAuthRedirect: true });
  },
  
  deleteVoice: (voiceId: string) =>
    api.delete(`/voice/${voiceId}`, { skipAuthRedirect: true }),
  
  cloneVoice: (payload: { voiceId?: string; name?: string; language?: string; text?: string }) =>
    api.post('/voice/clone', payload, { skipAuthRedirect: true }),
  
  generateSpeech: (voiceId: string, text: string) =>
    api.post('/voice/generate', { voiceId, text }, { skipAuthRedirect: true }),
};

export default api;
