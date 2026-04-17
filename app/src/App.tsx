import { useEffect } from 'react';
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

  useEffect(() => {
    fetchUser();
    fetchLanguages();
  }, []);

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
              element={isAuthenticated ? <Dashboard /> : <Navigate to="/?auth=login" />} 
            />
            <Route 
              path="/learn" 
              element={isAuthenticated ? <Learn /> : <Navigate to="/?auth=login" />} 
            />
            <Route 
              path="/voice" 
              element={isAuthenticated ? <Voice /> : <Navigate to="/?auth=login" />} 
            />
            <Route 
              path="/translate" 
              element={isAuthenticated ? <Translate /> : <Navigate to="/?auth=login" />} 
            />
            <Route 
              path="/tutor" 
              element={isAuthenticated ? <Tutor /> : <Navigate to="/?auth=login" />} 
            />
            <Route 
              path="/profile" 
              element={isAuthenticated ? <Profile /> : <Navigate to="/?auth=login" />} 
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
