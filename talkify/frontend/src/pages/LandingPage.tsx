import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { 
  Mic2, Languages, Gamepad2, Bot, Sparkles, ArrowRight,
  Star, CheckCircle, Zap, Globe, Trophy, Flame 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '../store/authStore';

const features = [
  {
    icon: Mic2,
    title: 'Voice Cloning',
    description: 'Clone your voice with AI and speak in 29+ languages with studio-grade quality.',
    color: 'blue',
  },
  {
    icon: Languages,
    title: 'Real-time Translation',
    description: 'Translate text and speech instantly across 50+ languages with natural accuracy.',
    color: 'teal',
  },
  {
    icon: Gamepad2,
    title: 'Gamified Learning',
    description: 'Learn through play with quizzes, challenges, and streak rewards.',
    color: 'amber',
  },
  {
    icon: Bot,
    title: 'AI Tutor',
    description: 'Get personalized lessons, feedback, and recommendations from your AI tutor.',
    color: 'violet',
  },
];

const languages = [
  { code: 'es', name: 'Spanish', flag: '🇪🇸', learners: '2.5M' },
  { code: 'fr', name: 'French', flag: '🇫🇷', learners: '1.8M' },
  { code: 'de', name: 'German', flag: '🇩🇪', learners: '1.2M' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', learners: '980K' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', learners: '750K' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', learners: '2.1M' },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for getting started',
    features: ['Core lessons', '5 voice mins', 'Basic quizzes', '3 languages'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$12',
    period: '/mo',
    description: 'For serious learners',
    features: ['Unlimited lessons', '120 voice mins', 'AI tutor', 'All languages', 'Analytics'],
    cta: 'Start Pro Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For teams & organizations',
    features: ['Custom pipeline', 'SSO', 'API access', 'Dedicated support', 'SLA'],
    cta: 'Contact Sales',
    popular: false,
  },
];

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-card p-6 hover:border-white/20 transition-all duration-300 group"
    >
      <div className={`w-12 h-12 rounded-xl bg-${feature.color}-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <feature.icon className={`w-6 h-6 text-${feature.color}-400`} />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
      <p className="text-sm text-gray-400">{feature.description}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const heroRef = useRef(null);
  
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center gradient-hero overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-cyan-400">AI-Powered Language Learning</span>
            </div>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="heading-display text-5xl sm:text-6xl lg:text-7xl text-white mb-6"
          >
            Speak the{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Future
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-400 mb-8 max-w-2xl mx-auto"
          >
            AI voices, real-time translation, and personalized lessons—built for 
            learners, creators, and teams.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              onClick={() => navigate('/?auth=login')}
              className="btn-primary text-base px-8 py-4"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              variant="outline"
              className="btn-secondary text-base px-8 py-4"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-6 text-sm text-gray-500"
          >
            No credit card required • 10 minutes of voice free
          </motion.p>
        </div>
        
        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="glass-card px-8 py-4 flex items-center gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">10K+</div>
              <div className="text-xs text-gray-400">Active Learners</div>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">50+</div>
              <div className="text-xs text-gray-400">Languages</div>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">4.9</div>
              <div className="text-xs text-gray-400">Rating</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-10 bg-[#0B0D10]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="eyebrow text-cyan-400 mb-4">Features</div>
            <h2 className="heading-section text-4xl sm:text-5xl text-white mb-4">
              Everything You Need to{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Master Languages
              </span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              From voice cloning to AI tutoring, Talkify provides all the tools 
              you need for effective language learning.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Languages Section */}
      <section id="languages" className="py-24 px-4 sm:px-6 lg:px-10 bg-[#0B0D10]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="eyebrow text-violet-400 mb-4">Languages</div>
            <h2 className="heading-section text-4xl sm:text-5xl text-white mb-4">
              Learn{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">
                50+ Languages
              </span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              From Spanish to Japanese, explore a world of languages with 
              structured lessons for every level.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {languages.map((lang, index) => (
              <motion.div
                key={lang.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass-card p-4 flex items-center gap-4 hover:border-violet-400/30 transition-colors cursor-pointer"
              >
                <span className="text-3xl">{lang.flag}</span>
                <div>
                  <div className="font-medium text-white">{lang.name}</div>
                  <div className="text-xs text-gray-400">{lang.learners} learners</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-10 bg-[#0B0D10]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="eyebrow text-amber-400 mb-4">Pricing</div>
            <h2 className="heading-section text-4xl sm:text-5xl text-white mb-4">
              Simple,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                Transparent Pricing
              </span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Start free and upgrade when you're ready. No hidden fees.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`glass-card p-6 relative ${
                  plan.popular ? 'border-amber-400/50 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <div className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-medium">
                      Most Popular
                    </div>
                  </div>
                )}
                
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-1">{plan.name}</h3>
                  <p className="text-sm text-gray-400">{plan.description}</p>
                </div>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  {plan.period && <span className="text-gray-400">{plan.period}</span>}
                </div>
                
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-gray-400">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Button
                  onClick={() => navigate('/?auth=login')}
                  className={`w-full ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-10 gradient-hero">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="heading-section text-4xl sm:text-5xl text-white mb-6">
            Ready to Start Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Language Journey?
            </span>
          </h2>
          <p className="text-gray-400 mb-8 text-lg">
            Join thousands of learners mastering new languages with AI.
          </p>
          <Button
            onClick={() => navigate('/?auth=login')}
            className="btn-primary text-lg px-10 py-5"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Get Started for Free
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-10 bg-[#0B0D10] border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <Mic2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-semibold text-white">Talkify</span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Support</a>
            </div>
            
            <div className="text-sm text-gray-500">
              © 2026 Talkify. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
