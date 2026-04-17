import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Flame, Trophy, Target, Clock, TrendingUp, 
  BookOpen, Mic2, Languages, MessageSquare, ChevronRight 
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';

const quickActions = [
  { label: 'Continue Learning', href: '/learn', icon: BookOpen, color: 'cyan' },
  { label: 'Voice Cloning', href: '/voice', icon: Mic2, color: 'violet' },
  { label: 'Translate', href: '/translate', icon: Languages, color: 'teal' },
  { label: 'AI Tutor', href: '/tutor', icon: MessageSquare, color: 'amber' },
];

const weeklyData = [45, 60, 40, 80, 55, 90, 70];

export default function Dashboard() {
  const { user } = useAuthStore();
  const { fetchLessons, lessons } = useAppStore();

  useEffect(() => {
    fetchLessons();
  }, []);

  const completedLessons = lessons.filter(l => l.userProgress?.completed).length;
  const inProgressLessons = lessons.filter(l => l.userProgress && !l.userProgress.completed).length;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'Learner'}! 👋
          </h1>
          <p className="text-gray-400">
            You're on a {user?.streak || 0}-day streak. Keep it up!
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Flame className="w-5 h-5 text-orange-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{user?.streak || 0}</div>
            <div className="text-sm text-gray-400">Day Streak</div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{(user?.totalXP || 0).toLocaleString()}</div>
            <div className="text-sm text-gray-400">Total XP</div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{completedLessons}</div>
            <div className="text-sm text-gray-400">Lessons Done</div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{inProgressLessons}</div>
            <div className="text-sm text-gray-400">In Progress</div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weekly Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-white">Weekly Progress</h2>
                  <p className="text-sm text-gray-400">Your learning activity this week</p>
                </div>
                <div className="flex items-center gap-2 text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">+23%</span>
                </div>
              </div>
              
              <div className="flex items-end gap-2 h-32">
                {weeklyData.map((height, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full bg-gradient-to-t from-cyan-500/60 to-cyan-400/30 rounded-t-md transition-all duration-500"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-3 text-xs text-gray-500">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-2 gap-4"
            >
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  to={action.href}
                  className="glass-card p-4 hover:border-white/20 transition-all group"
                >
                  <div className={`w-10 h-10 rounded-lg bg-${action.color}-500/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <action.icon className={`w-5 h-5 text-${action.color}-400`} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">{action.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              ))}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Level Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-white">{user?.level || 1}</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">Level {user?.level || 1}</h3>
              <p className="text-sm text-gray-400 mb-4">
                {(user?.totalXP || 0) % 1000} / 1000 XP to next level
              </p>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
                  style={{ width: `${((user?.totalXP || 0) % 1000) / 10}%` }}
                />
              </div>
            </motion.div>

            {/* Learning Languages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Your Languages</h3>
              <div className="space-y-3">
                {(user?.learningLanguages?.length || 0) > 0 ? (
                  user?.learningLanguages?.map((lang) => (
                    <div key={lang} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white">{lang}</span>
                      <div className="h-1.5 w-20 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan-400 rounded-full" style={{ width: '60%' }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-sm">No languages selected yet.</p>
                )}
              </div>
              <Link
                to="/learn"
                className="mt-4 text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                Add Language <ChevronRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
