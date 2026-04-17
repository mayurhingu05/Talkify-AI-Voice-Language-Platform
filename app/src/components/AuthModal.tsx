import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Loader2, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export function AuthModal() {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    requestOTP, 
    verifyOTP, 
    isLoading, 
    isAuthenticated,
    otpEmail,
    setOTPEmail 
  } = useAuthStore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');

  // Check URL params for auth
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('auth') === 'login' && !isAuthenticated) {
      setIsOpen(true);
    }
  }, [location.search, isAuthenticated]);

  // Close if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setIsOpen(false);
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleClose = () => {
    setIsOpen(false);
    setStep('email');
    setEmail('');
    setName('');
    setOtp('');
    setOTPEmail(null);
    // Remove auth param from URL
    const params = new URLSearchParams(location.search);
    params.delete('auth');
    navigate({ search: params.toString() }, { replace: true });
  };

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const result = await requestOTP(email, name);
    if (result.success) {
      toast.success(result.message);
      setStep('otp');
    } else {
      toast.error(result.message);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return;

    const result = await verifyOTP(otp);
    if (result.success) {
      toast.success(result.message);
      handleClose();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-md glass-card border border-white/10 p-6 sm:p-8">
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              {/* Content */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center mx-auto mb-4">
                  {step === 'email' ? (
                    <Mail className="w-8 h-8 text-white" />
                  ) : (
                    <CheckCircle className="w-8 h-8 text-white" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  {step === 'email' ? 'Welcome to Talkify' : 'Enter OTP'}
                </h2>
                <p className="text-sm text-gray-400">
                  {step === 'email' 
                    ? 'Enter your email to get started' 
                    : `We sent a 6-digit code to ${otpEmail}`}
                </p>
              </div>

              {/* Form */}
              {step === 'email' ? (
                <form onSubmit={handleRequestOTP} className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Full Name (optional)</label>
                    <Input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Email Address</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading || !email}
                    className="w-full btn-primary"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <ArrowRight className="w-4 h-4 mr-2" />
                    )}
                    Send OTP
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">6-Digit Code</label>
                    <Input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      maxLength={6}
                      required
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 text-center text-2xl tracking-[0.5em]"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading || otp.length !== 6}
                    className="w-full btn-primary"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Verify & Login
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStep('email')}
                    className="w-full text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    Use different email
                  </button>
                </form>
              )}

              {/* Info */}
              <p className="mt-6 text-xs text-gray-500 text-center">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
