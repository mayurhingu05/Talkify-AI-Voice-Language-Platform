import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Star, CheckCircle, Trophy, ChevronRight, BookOpen } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import { getDisplayContentForLesson } from '../lib/lessonDisplayContent';

const levels = ['beginner', 'intermediate', 'advanced'] as const;

const apiErr = (e: unknown) => {
  const ax = e as AxiosError<{ message?: string }>;
  return ax.response?.data?.message || ax.message || 'Request failed';
};

const difficultyColors = {
  beginner: 'text-green-400 bg-green-500/20',
  intermediate: 'text-yellow-400 bg-yellow-500/20',
  advanced: 'text-red-400 bg-red-500/20',
};

export default function Learn() {
  const { lessons, fetchLessons, fetchLanguages, startLesson, completeLesson, languages, selectedLanguage, setSelectedLanguage } = useAppStore();
  const { user, updateUser, isAuthenticated } = useAuthStore();
  const [activeLevel, setActiveLevel] = useState<string>('beginner');
  const [isCompleting, setIsCompleting] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<string | null>(null);

  useEffect(() => {
    void fetchLanguages();
  }, [fetchLanguages]);

  useEffect(() => {
    fetchLessons({ language: selectedLanguage || undefined, level: activeLevel });
  }, [selectedLanguage, activeLevel]);

  const handleComplete = async (lessonId: string) => {
    if (!isAuthenticated) {
      toast.error('Sign in to save lesson progress.');
      return;
    }
    setIsCompleting(lessonId);
    try {
      await completeLesson(lessonId, Math.floor(Math.random() * 30) + 70, {
        language: selectedLanguage || undefined,
        level: activeLevel,
      });
      toast.success('Lesson completed! 🎉');
      
      // Update user XP in store
      const newXP = (user?.totalXP || 0) + 20;
      updateUser({ totalXP: newXP });
    } catch (error) {
      const ax = error as AxiosError<{ message?: string }>;
      if (ax.response?.status === 401) {
        useAuthStore.getState().logout();
        toast.error('Session expired. Please sign in again.');
      } else {
        toast.error(apiErr(error));
      }
    } finally {
      setIsCompleting(null);
    }
  };

  const handleStart = async (lessonId: string) => {
    if (!isAuthenticated) {
      toast.error('Sign in to track lesson progress.');
      return;
    }
    setIsStarting(lessonId);
    try {
      await startLesson(lessonId);
      toast.success('Lesson started. Continue through the beginner path from scratch.');
      await fetchLessons({ language: selectedLanguage || undefined, level: activeLevel });
    } catch (error) {
      const ax = error as AxiosError<{ message?: string }>;
      const msg = apiErr(error);
      if (ax.response?.status === 401) {
        useAuthStore.getState().logout();
        toast.error('Session expired or invalid. Please sign in again.');
      } else {
        toast.error(msg);
      }
    } finally {
      setIsStarting(null);
    }
  };

  const filteredLessons = lessons.filter(l => 
    (!selectedLanguage || l.language === selectedLanguage) &&
    l.level === activeLevel
  );

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Language Lessons
          </h1>
          <p className="text-gray-400">
            Choose a language and level to start learning
          </p>
        </motion.div>

        {/* Language Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h2 className="text-sm text-gray-400 mb-3">Select Language</h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedLanguage(null)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                !selectedLanguage 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              All Languages
            </button>
            {languages.filter((lang) => lang.code !== 'en').map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelectedLanguage(lang.code)}
                className={`px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                  selectedLanguage === lang.code 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <span>{lang.flag}</span>
                {lang.name}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Level Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
            {levels.map((level) => (
              <button
                key={level}
                onClick={() => setActiveLevel(level)}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-colors ${
                  activeLevel === level
                    ? 'bg-white/10 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Lessons Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid gap-4"
        >
          {filteredLessons.length > 0 ? (
            filteredLessons.map((lesson, index) => (
              <motion.div
                key={String(lesson._id)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-5 hover:border-white/20 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${difficultyColors[lesson.level]}`}>
                        {lesson.level}
                      </span>
                      <span className="px-2 py-1 rounded text-xs font-medium bg-white/10 text-gray-400 capitalize">
                        {lesson.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1">{lesson.title}</h3>
                    <p className="text-sm text-gray-400 mb-3">{lesson.description}</p>
                    {(() => {
                      const previewBlocks = getDisplayContentForLesson(lesson);
                      if (!previewBlocks.length) return null;
                      return (
                      <div className="mb-4 rounded-xl border border-cyan-500/20 bg-gradient-to-b from-cyan-950/40 to-black/30 p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-cyan-400/90">
                          <BookOpen className="w-3.5 h-3.5" />
                          What this course covers
                        </div>
                        {previewBlocks.map((block, i) => {
                          if (block.type !== 'text' || !block.data) return null;
                          const title = typeof block.data.title === 'string' ? block.data.title : '';
                          const body = typeof block.data.body === 'string' ? block.data.body : '';
                          if (!title && !body) return null;
                          return (
                            <div key={i} className="text-sm">
                              {title ? (
                                <h4 className="font-medium text-white/95 mb-1">{title}</h4>
                              ) : null}
                              {body ? (
                                <p className="text-gray-400 whitespace-pre-wrap leading-relaxed">{body}</p>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                      );
                    })()}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {lesson.duration} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        {lesson.xpReward} XP
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    {lesson.userProgress?.completed ? (
                      <div className="flex items-center gap-2 text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm">Completed</span>
                      </div>
                    ) : (
                      <>
                        <Button
                          onClick={() => handleStart(String(lesson._id))}
                          disabled={isStarting === String(lesson._id)}
                          className="btn-primary"
                          size="sm"
                        >
                          {isStarting === String(lesson._id) ? (
                            'Starting...'
                          ) : lesson.userProgress ? (
                            'Continue'
                          ) : (
                            <>
                              Start from scratch <ChevronRight className="w-4 h-4 ml-1" />
                            </>
                          )}
                        </Button>
                        {lesson.userProgress && !lesson.userProgress.completed && (
                          <Button
                            onClick={() => handleComplete(String(lesson._id))}
                            disabled={isCompleting === String(lesson._id)}
                            variant="outline"
                            size="sm"
                            className="border-white/15 text-white hover:bg-white/10"
                          >
                            {isCompleting === String(lesson._id) ? 'Completing...' : 'Mark Complete'}
                          </Button>
                        )}
                      </>
                    )}
                    
                    {lesson.userProgress && !lesson.userProgress.completed && (
                      <div className="w-24">
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-cyan-400 rounded-full transition-all"
                            style={{ width: `${lesson.userProgress.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 mt-1">{lesson.userProgress.progress}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="glass-card p-12 text-center">
              <Trophy className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No lessons found</h3>
              <p className="text-gray-400">
                Try selecting a different language or level
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
