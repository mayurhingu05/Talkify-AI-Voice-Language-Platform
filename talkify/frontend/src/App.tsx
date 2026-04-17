import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Learn from './pages/Learn';
import Voice from './pages/Voice';
import Translate from './pages/Translate';
import Tutor from './pages/Tutor';
import Profile from './pages/Profile';

// Components
import { Navigation } from './components/Navigation';
import { AuthModal } from './components/AuthModal';
import { Toaster } from '@/components/ui/sonner';

function App() {
  const { isAuthenticated, fetchUser } = useAuthStore();
  const { fetchLanguages } = useAppStore();
  const [authResolved, setAuthResolved] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const hasToken = Boolean(localStorage.getItem('talkify_token'));
        if (hasToken) {
          await fetchUser();
        }
        await fetchLanguages();
      } finally {
        setAuthResolved(true);
      }
    };

    initializeApp();
  }, []);

  const renderProtectedRoute = (element: JSX.Element) => {
    if (!authResolved) {
      return <div className="min-h-screen pt-20" />;
    }
    return isAuthenticated ? element : <Navigate to="/?auth=login" replace />;
  };

  return (
    <Router>
      <div className="relative min-h-screen bg-[#0B0D10]">
        {/* Noise Overlay */}
        <div className="noise-overlay" />
        
        {/* Navigation */}
        <Navigation />
        
        {/* Main Content */}
        <main className="relative">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route 
              path="/dashboard" 
              element={renderProtectedRoute(<Dashboard />)} 
            />
            <Route 
              path="/learn" 
              element={renderProtectedRoute(<Learn />)} 
            />
            <Route 
              path="/voice" 
              element={renderProtectedRoute(<Voice />)} 
            />
            <Route 
              path="/translate" 
              element={renderProtectedRoute(<Translate />)} 
            />
            <Route 
              path="/tutor" 
              element={renderProtectedRoute(<Tutor />)} 
            />
            <Route 
              path="/profile" 
              element={renderProtectedRoute(<Profile />)} 
            />
          </Routes>
        </main>
        
        {/* Auth Modal */}
        <AuthModal />
        
        {/* Toast notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(18, 21, 28, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
