import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BoardProvider } from './context/BoardContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import InviteModal from './components/InviteModal';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';
import Profile from './pages/Profile';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // Auth Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-emeraldAccent-500/10 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-emeraldAccent-500 rounded-full animate-spin shadow-glass-glow" />
        </div>
      </div>
    );
  }

  // Guest Routes (Login / Sign Up)
  if (!user) {
    if (currentPage === 'register') {
      return <Register setCurrentPage={setCurrentPage} />;
    }
    return <Login setCurrentPage={setCurrentPage} />;
  }

  // Board details parsing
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
