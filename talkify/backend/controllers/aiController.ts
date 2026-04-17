import { Request, Response } from 'express';
import axios from 'axios';
import ChatMessage from '../models/ChatMessage';

// Mock AI responses for when no API key is available
const mockAIResponses: Record<string, string[]> = {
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

const getMockResponse = (message: string): string => {
  const lowerMsg = message.toLowerCase();
  let category = 'default';
  
  if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) category = 'greeting';
  else if (lowerMsg.includes('pronunciation')) category = 'pronunciation';
  else if (lowerMsg.includes('grammar')) category = 'grammar';
  else if (lowerMsg.includes('vocabulary') || lowerMsg.includes('word')) category = 'vocabulary';
  
  const responses = mockAIResponses[category];
  return responses[Math.floor(Math.random() * responses.length)];
};

type ChatTurn = { role: 'user' | 'assistant'; content: string };

function normalizeChatHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: string }).role;
    const content = (item as { content?: string }).content;
    if ((role === 'user' || role === 'assistant') && typeof content === 'string' && content.trim()) {
      out.push({ role, content: content.trim().slice(0, 8000) });
    }
  }
  return out.slice(-14);
}

// Chat with AI Tutor
export const chatWithTutor = async (req: Request, res: Response) => {
  try {
    const { message, language = 'English', topic } = req.body;
    const history = normalizeChatHistory(req.body.history);
    const userId = req.user?._id;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Save user message
    if (userId) {
      await ChatMessage.create({
        userId,
        role: 'user',
        content: message,
        language,
        topic
      });
    }

    let aiResponse = '';

    const topicLine = topic ? `Optional focus topic: ${topic}.` : '';
    const systemPrompt = `You are an expert language tutor. The student is practicing **${language}** as their target language.
${topicLine}

You will receive prior turns for context, then one final user message marked clearly — **answer that final message directly**.

Rules:
- Do not ignore the student's question. Do not reply with unrelated small talk.
- If they ask for translation, grammar, corrections, examples, or vocabulary, give concrete answers (with examples when useful).
- If they only said hello, greet briefly and ask what they want to work on.
- Prefer clear, concise explanations; short bullet lists are fine when helpful.
- If they write in another language, reply in that language for explanations unless they ask you to use only ${language}.`;

    const latestUserText = String(message).trim();
    const framedUserMessage = `--- Student's latest message (reply to this) ---\n${latestUserText}\n--- End ---`;

    // Try OpenAI if API key is available
    if (process.env.OPENAI_API_KEY) {
      try {
        const chatMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
          { role: 'system', content: systemPrompt },
          ...history.map((h) => ({ role: h.role, content: h.content })),
          { role: 'user', content: framedUserMessage }
        ];

        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-4o-mini',
            messages: chatMessages,
            max_tokens: 2000,
            temperature: 0.35
          },
          {
            headers: {
              'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const raw = response.data?.choices?.[0]?.message?.content;
        aiResponse = typeof raw === 'string' ? raw.trim() : '';
        if (!aiResponse) {
          throw new Error('Empty model response');
        }
      } catch (openaiError) {
        console.error('OpenAI chat error:', openaiError);
        aiResponse =
          'I could not generate a reply from the AI service. Please try again in a moment. If this persists, check OPENAI_API_KEY and server logs for errors from OpenAI.';
      }
    } else {
      aiResponse = getMockResponse(message);
    }

    // Save AI response
    if (userId) {
      await ChatMessage.create({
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
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response'
    });
  }
};

// Get chat history
export const getChatHistory = async (req: Request, res: Response) => {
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

    const messages = await ChatMessage.find({ userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string))
      .lean();

    res.json({
      success: true,
      data: {
        messages: messages.reverse()
      }
    });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat history'
    });
  }
};

// Text to Speech
export const textToSpeech = async (req: Request, res: Response) => {
  try {
    const { text, voice = 'alloy', language = 'en' } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required'
      });
    }

    const openaiVoices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'] as const;
    const ttsVoice = typeof voice === 'string' && openaiVoices.includes(voice as any)
      ? voice
      : 'alloy';

    // OpenAI TTS — works with OPENAI_API_KEY (no ElevenLabs required)
    if (process.env.OPENAI_API_KEY) {
      try {
        const response = await axios.post(
          'https://api.openai.com/v1/audio/speech',
          {
            model: 'tts-1',
            voice: ttsVoice,
            input: text,
            response_format: 'mp3'
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
              'Content-Type': 'application/json'
            },
            responseType: 'arraybuffer'
          }
        );

        res.set('Content-Type', 'audio/mpeg');
        return res.send(response.data);
      } catch (openaiTtsError) {
        console.log('OpenAI TTS error, trying next provider:', openaiTtsError);
      }
    }

    // Try ElevenLabs if API key is available
    if (process.env.ELEVENLABS_API_KEY) {
      try {
        const voiceId = language === 'es' ? '21m00Tcm4TlvDq8ikWAM' : 
                       language === 'fr' ? 'AZnzlk1XvdvUeBnXmlld' :
                       '21m00Tcm4TlvDq8ikWAM'; // Default voice

        const response = await axios.post(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
          {
            text,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5
            }
          },
          {
            headers: {
              'xi-api-key': process.env.ELEVENLABS_API_KEY,
              'Content-Type': 'application/json'
            },
            responseType: 'arraybuffer'
          }
        );

        res.set('Content-Type', 'audio/mpeg');
        return res.send(response.data);
      } catch (elevenlabsError) {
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
        message:
          'Add OPENAI_API_KEY for AI speech, or ELEVENLABS_API_KEY for ElevenLabs voices.'
      }
    });
  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate speech'
    });
  }
};

const TRANSLATE_LANG_NAMES: Record<string, string> = {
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

function sanitizeTranslatedText(raw: string): string {
  let t = raw.trim();
  t = t.replace(/^[\s"'`«»]+|[\s"'`«»]+$/g, '').trim();
  return t;
}

/** Prefer OpenAI when configured — often stronger than Google for Hindi and nuanced phrasing. */
async function translateWithOpenAI(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string | null> {
  if (!process.env.OPENAI_API_KEY) return null;

  const sourceName = TRANSLATE_LANG_NAMES[sourceLang] || sourceLang;
  const targetName = TRANSLATE_LANG_NAMES[targetLang] || targetLang;

  const scriptHint =
    targetLang === 'hi'
      ? ' For Hindi output: use natural, idiomatic Hindi in Devanagari script only (देवनागरी). Do not use Romanized Hindi. Keep proper nouns and technical terms sensible for Hindi readers.'
      : sourceLang === 'hi'
        ? ' The source may be in Devanagari Hindi; read it carefully before translating.'
        : '';

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional translator. Translate naturally and preserve meaning, tone, proper names, numbers, and formatting. Output ONLY the translated text — no quotes, labels, markdown fences, or explanations.' +
              scriptHint
          },
          {
            role: 'user',
            content: `Translate from ${sourceName} (${sourceLang}) to ${targetName} (${targetLang}):\n\n${text}`
          }
        ],
        temperature: sourceLang === 'hi' || targetLang === 'hi' ? 0.15 : 0.2,
        max_tokens: 4096
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const raw = response.data?.choices?.[0]?.message?.content;
    const translatedText = typeof raw === 'string' ? sanitizeTranslatedText(raw) : '';
    return translatedText || null;
  } catch (e) {
    console.log('OpenAI translate error, using fallback:', e);
    return null;
  }
}

// Translate text
export const translate = async (req: Request, res: Response) => {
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

    // OpenAI first when configured (strong quality, especially for Hindi ↔ other languages).
    const openAiText = await translateWithOpenAI(text, sourceLang, targetLang);
    if (openAiText) {
      return res.json({
        success: true,
        data: {
          translatedText: openAiText,
          detectedSourceLanguage: sourceLang,
          mock: false
        }
      });
    }

    // Try Google Translate if API key is available
    if (process.env.GOOGLE_TRANSLATE_API_KEY) {
      try {
        const response = await axios.post(
          `https://translation.googleapis.com/language/translate/v2?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`,
          {
            q: text,
            source: sourceLang,
            target: targetLang,
            format: 'text'
          }
        );

        return res.json({
          success: true,
          data: {
            translatedText: response.data.data.translations[0].translatedText,
            detectedSourceLanguage: response.data.data.translations[0].detectedSourceLanguage || sourceLang
          }
        });
      } catch (googleError) {
        console.log('Google Translate error, using mock:', googleError);
      }
    }

    // LibreTranslate public instance (no key) — better than MyMemory for many pairs including Hindi.
    try {
      const ltResponse = await axios.post(
        'https://libretranslate.de/translate',
        {
          q: text,
          source: sourceLang,
          target: targetLang,
          format: 'text'
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 20000
        }
      );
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
    } catch (libreError) {
      console.log('LibreTranslate fallback failed:', libreError);
    }

    // Try a free public translation endpoint as fallback (no API key required).
    try {
      const fallbackResponse = await axios.get('https://api.mymemory.translated.net/get', {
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
    } catch (fallbackError) {
      console.log('MyMemory translate fallback failed:', fallbackError);
    }

    // Mock translations
    const mockTranslations: Record<string, Record<string, string>> = {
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
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to translate text'
    });
  }
};

// Speech to Text (mock)
export const speechToText = async (req: Request, res: Response) => {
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
  } catch (error) {
    console.error('STT error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to transcribe speech'
    });
  }
};

// Get supported languages
export const getLanguages = async (req: Request, res: Response) => {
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
