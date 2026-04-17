import { Request, Response } from 'express';
import Lesson from '../models/Lesson';
import User from '../models/User';
import UserProgress from '../models/UserProgress';
import { getStarterLessonContent } from '../data/starterLessonContent';

const languageNames: Record<string, string> = {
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

const buildStarterLessons = (languageCode: string) => {
  const label = languageNames[languageCode] || languageCode.toUpperCase();
  return [
    {
      title: `${label} Alphabet & Sounds`,
      description: `Start from scratch by learning ${label} letters and pronunciation.`,
      language: languageCode,
      level: 'beginner' as const,
      category: 'reading' as const,
      duration: 15,
      xpReward: 20,
      order: 1,
      content: getStarterLessonContent(languageCode, 1)
    },
    {
      title: `${label} Greetings & Introductions`,
      description: `Learn your first conversation phrases in ${label}.`,
      language: languageCode,
      level: 'beginner' as const,
      category: 'speaking' as const,
      duration: 12,
      xpReward: 25,
      order: 2,
      content: getStarterLessonContent(languageCode, 2)
    },
    {
      title: `${label} Core Vocabulary`,
      description: `Build a beginner vocabulary foundation in ${label}.`,
      language: languageCode,
      level: 'beginner' as const,
      category: 'writing' as const,
      duration: 18,
      xpReward: 30,
      order: 3,
      content: getStarterLessonContent(languageCode, 3)
    }
  ];
};

// Get all lessons
export const getLessons = async (req: Request, res: Response) => {
  try {
    const { language, level, category } = req.query;
    
    const query: any = { isActive: true };
    if (language) query.language = language;
    if (level) query.level = level;
    if (category) query.category = category;

    let lessons = await Lesson.find(query)
      .sort({ order: 1 })
      .lean();

    // If a selected language has no lessons yet, create a beginner starter track.
    if (lessons.length === 0 && typeof language === 'string' && (!level || level === 'beginner')) {
      const starterLessons = buildStarterLessons(language);
      await Lesson.insertMany(starterLessons);
      lessons = await Lesson.find(query).sort({ order: 1 }).lean();
    }

    // If user is authenticated, get their progress
    let lessonsWithProgress: any[] = lessons;
    if (req.user?._id) {
      const progress = await UserProgress.find({
        userId: req.user._id,
        lessonId: { $in: lessons.map((l: any) => l._id) }
      }).lean();

      const progressMap = new Map(progress.map((p: any) => [p.lessonId.toString(), p]));

      lessonsWithProgress = lessons.map((lesson: any) => ({
        ...lesson,
        userProgress: progressMap.get(lesson._id.toString()) || null
      }));
    }

    const queryLang = typeof language === 'string' ? language : undefined;
    const withContent = lessonsWithProgress.map((lesson: any) => {
      const hasContent = Array.isArray(lesson.content) && lesson.content.length > 0;
      if (hasContent) return lesson;
      const desc = typeof lesson.description === 'string' ? lesson.description : '';
      const title = typeof lesson.title === 'string' ? lesson.title : '';
      // Lesson 1 uses "Start from scratch" in description; lessons 2–3 do not — match titles too.
      const isAutoStarterLesson =
        desc.includes('Start from scratch') ||
        /Alphabet & Sounds/.test(title) ||
        /Greetings & Introductions/.test(title) ||
        /Core Vocabulary/.test(title);
      if (!isAutoStarterLesson) return lesson;
      const order = typeof lesson.order === 'number' ? lesson.order : 1;
      const code = lesson.language || queryLang || 'en';
      return {
        ...lesson,
        content: getStarterLessonContent(String(code), order)
      };
    });

    res.json({
      success: true,
      data: { lessons: withContent }
    });
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get lessons'
    });
  }
};

// Get single lesson
export const getLesson = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const lesson = await Lesson.findById(id).lean();

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    // Get user progress if authenticated
    let userProgress = null;
    if (req.user?._id) {
      userProgress = await UserProgress.findOne({
        userId: req.user._id,
        lessonId: id
      }).lean();
    }

    res.json({
      success: true,
      data: { lesson, userProgress }
    });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get lesson'
    });
  }
};

// Start lesson
export const startLesson = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const lesson = await Lesson.findById(lessonId).select('_id').lean();
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    // Find or create progress
    let progress = await UserProgress.findOne({ userId, lessonId });

    if (!progress) {
      progress = new UserProgress({
        userId,
        lessonId,
        attempts: 1,
        lastAttemptAt: new Date()
      });
    } else {
      progress.attempts += 1;
      progress.lastAttemptAt = new Date();
    }

    await progress.save();

    res.json({
      success: true,
      data: { progress }
    });
  } catch (error) {
    console.error('Start lesson error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start lesson'
    });
  }
};

// Complete lesson
export const completeLesson = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;
    const { score, timeSpent } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Get lesson details
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    // Update progress
    let progress = await UserProgress.findOne({ userId, lessonId });

    if (!progress) {
      progress = new UserProgress({
        userId,
        lessonId,
        completed: true,
        progress: 100,
        score: score || 0,
        timeSpent: timeSpent || 0,
        completedAt: new Date()
      });
    } else {
      progress.completed = true;
      progress.progress = 100;
      progress.score = score || progress.score;
      progress.timeSpent = timeSpent || progress.timeSpent;
      progress.completedAt = new Date();
    }

    await progress.save();

    // Update user stats
    const user = await User.findById(userId);
    if (user) {
      user.totalXP += lesson.xpReward;
      
      // Update streak
      const today = new Date();
      const lastPractice = user.lastPracticeDate;
      
      if (lastPractice) {
        const diffDays = Math.floor((today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          user.streak += 1;
        } else if (diffDays > 1) {
          user.streak = 1;
        }
      } else {
        user.streak = 1;
      }
      
      user.lastPracticeDate = today;
      
      // Update level based on XP
      user.level = Math.floor(user.totalXP / 1000) + 1;
      
      await user.save();
    }

    res.json({
      success: true,
      message: 'Lesson completed!',
      data: {
        progress,
        xpEarned: lesson.xpReward,
        totalXP: user?.totalXP,
        streak: user?.streak
      }
    });
  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete lesson'
    });
  }
};

// Update lesson progress
export const updateProgress = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;
    const { progress: progressPercent } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    let progress = await UserProgress.findOne({ userId, lessonId });

    if (!progress) {
      progress = new UserProgress({
        userId,
        lessonId,
        progress: progressPercent
      });
    } else {
      progress.progress = Math.max(progress.progress, progressPercent);
    }

    await progress.save();

    res.json({
      success: true,
      data: { progress }
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress'
    });
  }
};

// Get user stats
export const getUserStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const user = await User.findById(userId).select('streak totalXP level lastPracticeDate');
    
    const completedLessons = await UserProgress.countDocuments({
      userId,
      completed: true
    });

    const totalTime = await UserProgress.aggregate([
      { $match: { userId, completed: true } },
      { $group: { _id: null, total: { $sum: '$timeSpent' } } }
    ]);

    res.json({
      success: true,
      data: {
        streak: user?.streak || 0,
        totalXP: user?.totalXP || 0,
        level: user?.level || 1,
        completedLessons,
        totalTime: totalTime[0]?.total || 0,
        lastPracticeDate: user?.lastPracticeDate
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user stats'
    });
  }
};

// Seed lessons (for initial setup)
export const seedLessons = async (req: Request, res: Response) => {
  try {
    const { language } = req.body;

    if (language && typeof language === 'string') {
      await Lesson.deleteMany({ language });
      await Lesson.insertMany(buildStarterLessons(language));

      return res.json({
        success: true,
        message: `${languageNames[language] || language.toUpperCase()} lessons seeded successfully`
      });
    }

    const lessonsData = [
      // Spanish Beginner
      {
        title: 'Spanish Greetings',
        description: 'Learn basic greetings in Spanish',
        language: 'es',
        level: 'beginner',
        category: 'speaking',
        duration: 10,
        xpReward: 20,
        order: 1
      },
      {
        title: 'Spanish Numbers 1-20',
        description: 'Master counting in Spanish',
        language: 'es',
        level: 'beginner',
        category: 'reading',
        duration: 15,
        xpReward: 25,
        order: 2
      },
      // French Beginner
      {
        title: 'French Introductions',
        description: 'Introduce yourself in French',
        language: 'fr',
        level: 'beginner',
        category: 'speaking',
        duration: 12,
        xpReward: 20,
        order: 1
      },
      // Japanese Beginner
      {
        title: 'Hiragana Basics',
        description: 'Learn the Japanese hiragana alphabet',
        language: 'ja',
        level: 'beginner',
        category: 'reading',
        duration: 20,
        xpReward: 30,
        order: 1
      }
    ];

    await Lesson.deleteMany({});
    await Lesson.insertMany(lessonsData);

    res.json({
      success: true,
      message: 'Lessons seeded successfully'
    });
  } catch (error) {
    console.error('Seed lessons error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to seed lessons'
    });
  }
};
