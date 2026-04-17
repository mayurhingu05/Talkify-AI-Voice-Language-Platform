"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLanguages = exports.speechToText = exports.translate = exports.textToSpeech = exports.getChatHistory = exports.chatWithTutor = void 0;
const axios_1 = __importDefault(require("axios"));
const ChatMessage_1 = __importDefault(require("../models/ChatMessage"));
// Mock AI responses for when no API key is available
const mockAIResponses = {
    greeting: [
        "Hello! I'm your AI language tutor. How can I help you today?",
        "Hi there! Ready to practice some language skills?",
        "Welcome back! What would you like to learn today?"
    ],
    pronunciation: [
        "Let's work on your pronunciation. Try saying this: 'The quick brown fox jumps over the lazy dog.'",
        "Great question! For better pronunciation, focus on the vowel sounds. Let's practice together.",
        "I noticed you want to improve pronunciation. Let's start with some tongue twisters!"
    ],
    grammar: [
        "Grammar is all about patterns. Let me explain this rule with some examples.",
        "Good question! In this case, you should use the present perfect tense.",
        "Let's break down this grammar point step by step."
    ],
    vocabulary: [
        "Here's a new word for you: 'Serendipity' - it means finding something good without looking for it.",
        "Let's expand your vocabulary! Try using these words in sentences.",
        "Great word choice! Here are some synonyms you can use."
    ],
    default: [
        "That's an interesting question! Let me help you with that.",
        "I'd be happy to help you learn! Let's break this down together.",
        "Great progress! Keep practicing and you'll master this in no time.",
        "Let me create a personalized lesson for you based on your goals.",
        "Excellent question! This is an important concept to understand."
    ]
};
const getMockResponse = (message) => {
    const lowerMsg = message.toLowerCase();
    let category = 'default';
    if (lowerMsg.includes('hello') || lowerMsg.includes('hi'))
        category = 'greeting';
    else if (lowerMsg.includes('pronunciation'))
        category = 'pronunciation';
    else if (lowerMsg.includes('grammar'))
        category = 'grammar';
    else if (lowerMsg.includes('vocabulary') || lowerMsg.includes('word'))
        category = 'vocabulary';
    const responses = mockAIResponses[category];
    return responses[Math.floor(Math.random() * responses.length)];
};
// Chat with AI Tutor
const chatWithTutor = async (req, res) => {
    try {
        const { message, language = 'English', topic } = req.body;
        const userId = req.user?._id;
        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }
        // Save user message
        if (userId) {
            await ChatMessage_1.default.create({
                userId,
                role: 'user',
                content: message,
                language,
                topic
            });
        }
        let aiResponse;
        // Try OpenAI if API key is available
        if (process.env.OPENAI_API_KEY) {
            try {
                const response = await axios_1.default.post('https://api.openai.com/v1/chat/completions', {
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: `You are a helpful AI language tutor. The user is learning ${language}. ${topic ? `Focus on ${topic}.` : ''} Be encouraging, provide clear explanations, and offer practical examples.`
                        },
                        {
                            role: 'user',
                            content: message
                        }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                }, {
                    headers: {
                        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                });
                aiResponse = response.data.choices[0].message.content;
            }
            catch (openaiError) {
                console.log('OpenAI error, using mock response:', openaiError);
                aiResponse = getMockResponse(message);
            }
        }
        else {
            // Use mock response
            aiResponse = getMockResponse(message);
        }
        // Save AI response
        if (userId) {
            await ChatMessage_1.default.create({
                userId,
                role: 'assistant',
                content: aiResponse,
                language,
                topic
            });
        }
        res.json({
            success: true,
            data: {
                message: aiResponse,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get AI response'
        });
    }
};
exports.chatWithTutor = chatWithTutor;
// Get chat history
const getChatHistory = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { limit = 50 } = req.query;
        if (!userId) {
            return res.json({
                success: true,
                data: {
                    messages: []
                }
            });
        }
        const messages = await ChatMessage_1.default.find({ userId })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .lean();
        res.json({
            success: true,
            data: {
                messages: messages.reverse()
            }
        });
    }
    catch (error) {
        console.error('Get chat history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get chat history'
        });
    }
};
exports.getChatHistory = getChatHistory;
// Text to Speech
const textToSpeech = async (req, res) => {
    try {
        const { text, voice = 'alloy', language = 'en' } = req.body;
        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Text is required'
            });
        }
        const openaiVoices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
        const ttsVoice = typeof voice === 'string' && openaiVoices.includes(voice)
            ? voice
            : 'alloy';
        // OpenAI TTS — works with OPENAI_API_KEY (no ElevenLabs required)
        if (process.env.OPENAI_API_KEY) {
            try {
                const response = await axios_1.default.post('https://api.openai.com/v1/audio/speech', {
                    model: 'tts-1',
                    voice: ttsVoice,
                    input: text,
                    response_format: 'mp3'
                }, {
                    headers: {
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                });
                res.set('Content-Type', 'audio/mpeg');
                return res.send(response.data);
            }
            catch (openaiTtsError) {
                console.log('OpenAI TTS error, trying next provider:', openaiTtsError);
            }
        }
        // Try ElevenLabs if API key is available
        if (process.env.ELEVENLABS_API_KEY) {
            try {
                const voiceId = language === 'es' ? '21m00Tcm4TlvDq8ikWAM' :
                    language === 'fr' ? 'AZnzlk1XvdvUeBnXmlld' :
                        '21m00Tcm4TlvDq8ikWAM'; // Default voice
                const response = await axios_1.default.post(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
                    text,
                    model_id: 'eleven_monolingual_v1',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.5
                    }
                }, {
                    headers: {
                        'xi-api-key': process.env.ELEVENLABS_API_KEY,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                });
                res.set('Content-Type', 'audio/mpeg');
                return res.send(response.data);
            }
            catch (elevenlabsError) {
                console.log('ElevenLabs error, using fallback:', elevenlabsError);
            }
        }
        // Fallback: Return mock audio info
        res.json({
            success: true,
            data: {
                text,
                voice,
                language,
                audioUrl: null,
                message: 'Add OPENAI_API_KEY for AI speech, or ELEVENLABS_API_KEY for ElevenLabs voices.'
            }
        });
    }
    catch (error) {
        console.error('TTS error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate speech'
        });
    }
};
exports.textToSpeech = textToSpeech;
// Translate text
const translate = async (req, res) => {
    try {
        const { text, sourceLang = 'en', targetLang } = req.body;
        if (!text || !targetLang) {
            return res.status(400).json({
                success: false,
                message: 'Text and target language are required'
            });
        }
        if (sourceLang === targetLang) {
            return res.json({
                success: true,
                data: {
                    translatedText: text,
                    detectedSourceLanguage: sourceLang,
                    mock: true
                }
            });
        }
        // Try Google Translate if API key is available
        if (process.env.GOOGLE_TRANSLATE_API_KEY) {
            try {
                const response = await axios_1.default.post(`https://translation.googleapis.com/language/translate/v2?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`, {
                    q: text,
                    source: sourceLang,
                    target: targetLang,
                    format: 'text'
                });
                return res.json({
                    success: true,
                    data: {
                        translatedText: response.data.data.translations[0].translatedText,
                        detectedSourceLanguage: response.data.data.translations[0].detectedSourceLanguage || sourceLang
                    }
                });
            }
            catch (googleError) {
                console.log('Google Translate error, using mock:', googleError);
            }
        }
        // OpenAI — accurate translations when OPENAI_API_KEY is set
        if (process.env.OPENAI_API_KEY) {
            try {
                const langNames = {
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
                const sourceName = langNames[sourceLang] || sourceLang;
                const targetName = langNames[targetLang] || targetLang;
                const scriptHint = targetLang === 'hi'
                    ? ' The translation must be in Hindi using Devanagari script (देवनागरी), not Romanized Hindi.'
                    : sourceLang === 'hi'
                        ? ' The source text may be in Devanagari; translate it accurately.'
                        : '';
                const response = await axios_1.default.post('https://api.openai.com/v1/chat/completions', {
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a professional translator. Translate naturally and preserve meaning, tone, proper names, numbers, and formatting. Output ONLY the translated text — no quotes, labels, or explanations.' +
                                scriptHint
                        },
                        {
                            role: 'user',
                            content: `Translate from ${sourceName} (${sourceLang}) to ${targetName} (${targetLang}):\n\n${text}`
                        }
                    ],
                    temperature: 0.2,
                    max_tokens: 4096
                }, {
                    headers: {
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                });
                const translatedText = response.data?.choices?.[0]?.message?.content?.trim();
                if (translatedText) {
                    return res.json({
                        success: true,
                        data: {
                            translatedText,
                            detectedSourceLanguage: sourceLang,
                            mock: false
                        }
                    });
                }
            }
            catch (openaiTranslateError) {
                console.log('OpenAI translate error, using fallback:', openaiTranslateError);
            }
        }
        // LibreTranslate public instance (no key) — better than MyMemory for many pairs including Hindi.
        try {
            const ltResponse = await axios_1.default.post('https://libretranslate.de/translate', {
                q: text,
                source: sourceLang,
                target: targetLang,
                format: 'text'
            }, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 20000
            });
            const ltText = ltResponse.data?.translatedText?.trim();
            if (ltText && ltText !== text) {
                return res.json({
                    success: true,
                    data: {
                        translatedText: ltText,
                        detectedSourceLanguage: sourceLang,
                        mock: false
                    }
                });
            }
        }
        catch (libreError) {
            console.log('LibreTranslate fallback failed:', libreError);
        }
        // Try a free public translation endpoint as fallback (no API key required).
        try {
            const fallbackResponse = await axios_1.default.get('https://api.mymemory.translated.net/get', {
                params: {
                    q: text,
                    langpair: `${sourceLang}|${targetLang}`
                },
                timeout: 20000
            });
            const translatedText = fallbackResponse.data?.responseData?.translatedText;
            const match = parseFloat(fallbackResponse.data?.responseData?.match || '0');
            if (translatedText && translatedText.trim() && match > 0.3) {
                return res.json({
                    success: true,
                    data: {
                        translatedText,
                        detectedSourceLanguage: sourceLang,
                        mock: false
                    }
                });
            }
        }
        catch (fallbackError) {
            console.log('MyMemory translate fallback failed:', fallbackError);
        }
        // Mock translations
        const mockTranslations = {
            'Hello, how are you?': {
                'es': '¡Hola! ¿Cómo estás?',
                'fr': 'Bonjour, comment allez-vous?',
                'de': 'Hallo, wie geht es dir?',
                'it': 'Ciao, come stai?',
                'pt': 'Olá, como você está?',
                'ja': 'こんにちは、お元気ですか？',
                'ko': '안녕하세요, 어떻게 지내세요?',
                'zh': '你好，你好吗？',
                'hi': 'नमस्ते, आप कैसे हैं?',
                'ar': 'مرحبا، كيف حالك؟'
            }
        };
        const translation = mockTranslations[text]?.[targetLang] ||
            (sourceLang === targetLang ? text : `[${targetLang.toUpperCase()}] ${text}`);
        res.json({
            success: true,
            data: {
                translatedText: translation,
                detectedSourceLanguage: sourceLang,
                mock: true
            }
        });
    }
    catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to translate text'
        });
    }
};
exports.translate = translate;
// Speech to Text (mock)
const speechToText = async (req, res) => {
    try {
        // In a real implementation, this would process audio file
        // For now, return mock response
        res.json({
            success: true,
            data: {
                text: 'This is a mock transcription. In production, upload an audio file.',
                confidence: 0.95,
                language: 'en'
            }
        });
    }
    catch (error) {
        console.error('STT error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to transcribe speech'
        });
    }
};
exports.speechToText = speechToText;
// Get supported languages
const getLanguages = async (req, res) => {
    const languages = [
        { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
        { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
        { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
        { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
        { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
        { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
        { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
        { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
        { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
        { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
        { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' }
    ];
    res.json({
        success: true,
        data: { languages }
    });
};
exports.getLanguages = getLanguages;
//# sourceMappingURL=aiController.js.map