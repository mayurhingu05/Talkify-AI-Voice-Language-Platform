import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRightLeft, Copy, Volume2, Languages, CheckCircle } from 'lucide-react';
import { aiAPI } from '../services/api';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const popularLanguages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
];

export default function Translate() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      toast.error('Please enter text to translate');
      return;
    }

    setIsTranslating(true);
    try {
      const response = await aiAPI.translate(sourceText, targetLang, sourceLang);
      if (response.data.success) {
        setTranslatedText(response.data.data.translatedText);
        toast.success('Translated!');
      }
    } catch (error) {
      toast.error('Failed to translate');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const handleSpeak = async (text: string, lang: string) => {
    if (!text.trim()) return;
    setIsSpeaking(true);
    try {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } else {
        await aiAPI.textToSpeech(text, undefined, lang);
      }
      toast.success('Playing audio...');
    } catch (error) {
      toast.error('Failed to play audio');
    } finally {
      setIsSpeaking(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Translate
          </h1>
          <p className="text-gray-400">
            Translate text instantly between 50+ languages
          </p>
        </motion.div>

        {/* Language Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-4 mb-6"
        >
          <div className="flex items-center justify-between gap-4">
            {/* Source Language */}
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-2 block">From</label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-400/50"
              >
                {popularLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#111827] text-white">
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <button
              onClick={handleSwap}
              className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors mt-5"
            >
              <ArrowRightLeft className="w-5 h-5 text-gray-400" />
            </button>

            {/* Target Language */}
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-2 block">To</label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-400/50"
              >
                {popularLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#111827] text-white">
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Translation Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 gap-4"
        >
          {/* Source Text */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">
                {popularLanguages.find(l => l.code === sourceLang)?.name}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSpeak(sourceText, sourceLang)}
                  disabled={!sourceText || isSpeaking}
                  className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleCopy(sourceText)}
                  disabled={!sourceText}
                  className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Enter text to translate..."
              rows={6}
              className="w-full bg-transparent text-white resize-none focus:outline-none"
            />
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
              <span className="text-xs text-gray-500">{sourceText.length} characters</span>
              <Button
                onClick={handleTranslate}
                disabled={isTranslating || !sourceText.trim()}
                className="btn-primary"
                size="sm"
              >
                {isTranslating ? (
                  'Translating...'
                ) : (
                  <>
                    <Languages className="w-4 h-4 mr-2" />
                    Translate
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Translated Text */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">
                {popularLanguages.find(l => l.code === targetLang)?.name}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSpeak(translatedText, targetLang)}
                  disabled={!translatedText || isSpeaking}
                  className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleCopy(translatedText)}
                  disabled={!translatedText}
                  className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              value={translatedText}
              readOnly
              placeholder="Translation will appear here..."
              rows={6}
              className="w-full bg-transparent text-white resize-none focus:outline-none"
            />
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
              <span className="text-xs text-gray-500">{translatedText.length} characters</span>
              {translatedText && (
                <span className="text-xs text-green-400 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Translated
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Phrases */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h3 className="text-sm text-gray-400 mb-4">Quick Phrases</h3>
          <div className="flex flex-wrap gap-2">
            {['Hello', 'Thank you', 'How are you?', 'Good morning', 'Please', 'Sorry'].map((phrase) => (
              <button
                key={phrase}
                onClick={() => setSourceText(phrase)}
                className="px-4 py-2 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white transition-colors text-sm"
              >
                {phrase}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
