import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BoardProvider } from './context/BoardContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import InviteModal from './components/InviteModal';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';
import MyTasks from './pages/MyTasks';
import Profile from './pages/Profile';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // Handle automatic routing redirects based on authentication status changes
  useEffect(() => {
    if (!loading) {
      if (user) {
        // Logged-in users should not see guest pages
        if (currentPage === 'landing' || currentPage === 'login' || currentPage === 'register') {
          setCurrentPage('dashboard');
        }
      } else {
        // Logged-out users should only see guest pages
        if (currentPage !== 'login' && currentPage !== 'register') {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading, currentPage]);

  // Auth Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-indigoAccent-500/10 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-indigoAccent-500 rounded-full animate-spin shadow-glass-glow" />
        </div>
      </div>
    );
  }

  // Guest Routes (Unauthenticated views)
  if (!user) {
    if (currentPage === 'register') {
      return <Register setCurrentPage={setCurrentPage} />;
    }
    if (currentPage === 'login') {
      return <Login setCurrentPage={setCurrentPage} />;
    }
    return <Landing setCurrentPage={setCurrentPage} />;
  }

  // Board details parsing for authenticated users
  const isBoardView = currentPage.startsWith('board-');
  const activeBoardId = isBoardView ? currentPage.split('board-')[1] : null;

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col">
      {/* Sidebar - Navigation panel */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Top Header Navbar */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        onOpenInviteModal={() => setIsInviteOpen(true)}
      />

      {/* Main Pages Content area */}
      <main className="flex-1">
        {currentPage === 'dashboard' && <Dashboard setCurrentPage={setCurrentPage} />}
        {currentPage === 'tasks' && <MyTasks />}
        {currentPage === 'profile' && <Profile />}
        {isBoardView && <BoardView boardId={activeBoardId} />}
      </main>

      {/* Global Invitation Modal */}
      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BoardProvider>
        <AppContent />
      </BoardProvider>
    </AuthProvider>
  );
}

export default App;
