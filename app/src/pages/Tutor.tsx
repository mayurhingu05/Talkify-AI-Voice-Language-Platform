import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, Languages, BookOpen, Mic } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const quickTopics = [
  { label: 'Grammar', icon: BookOpen },
  { label: 'Vocabulary', icon: Sparkles },
  { label: 'Pronunciation', icon: Mic },
  { label: 'Conversation', icon: Languages },
];

export default function Tutor() {
  const { chatMessages, sendChatMessage, isChatLoading, fetchChatHistory, clearChat } = useAppStore();
  const [inputMessage, setInputMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchChatHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputMessage.trim()) return;

    const message = inputMessage;
    setInputMessage('');
    try {
      await sendChatMessage(message, selectedLanguage);
    } catch {
      toast.error(
        'The tutor could not respond. Check your connection and that OPENAI_API_KEY is set on the server.'
      );
    }
  };

  const handleTopicClick = (topic: string) => {
    const messages: Record<string, string> = {
      'Grammar': 'Can you explain some grammar rules?',
      'Vocabulary': 'Help me learn new vocabulary',
      'Pronunciation': 'I want to practice pronunciation',
      'Conversation': 'Let\'s have a conversation practice',
    };
    setInputMessage(messages[topic]);
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            AI Tutor
          </h1>
          <p className="text-gray-400">
            Your personal AI language learning assistant
          </p>
        </motion.div>

        {/* Language Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-4 mb-4"
        >
          <span className="text-sm text-gray-400">Learning:</span>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-cyan-400/50"
          >
            {[
              'English',
              'Spanish',
              'French',
              'German',
              'Italian',
              'Portuguese',
              'Japanese',
              'Korean',
              'Chinese',
              'Hindi',
              'Arabic',
              'Russian',
            ].map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <button
            onClick={clearChat}
            className="ml-auto text-sm text-gray-400 hover:text-white transition-colors"
          >
            Clear Chat
          </button>
        </motion.div>

        {/* Quick Topics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2 mb-4"
        >
          {quickTopics.map((topic) => (
            <button
              key={topic.label}
              onClick={() => handleTopicClick(topic.label)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white transition-colors text-sm"
            >
              <topic.icon className="w-4 h-4" />
              {topic.label}
            </button>
          ))}
        </motion.div>

        {/* Chat Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card flex flex-col h-[calc(100%-12rem)]"
        >
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center mx-auto mb-4">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Hello! I'm your AI Tutor
                </h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  I can help you with grammar, vocabulary, pronunciation, and more. 
                  What would you like to learn today?
                </p>
              </div>
            )}
            
            {chatMessages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'assistant'
                      ? 'bg-gradient-to-br from-cyan-400 to-blue-500'
                      : 'bg-white/10'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <Bot className="w-4 h-4 text-white" />
                  ) : (
                    <User className="w-4 h-4 text-white" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                    message.role === 'assistant'
                      ? 'bg-white/5 text-white rounded-tl-sm'
                      : 'bg-cyan-500/20 text-cyan-100 rounded-tr-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <span className="text-xs text-gray-500 mt-1 block">
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isChatLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-tl-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask your tutor anything..."
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50"
              />
              <Button
                type="submit"
                disabled={isChatLoading || !inputMessage.trim()}
                className="btn-primary px-4"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
