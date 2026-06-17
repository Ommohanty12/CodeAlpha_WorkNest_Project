import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import { Share2, Plus, ArrowLeft } from 'lucide-react';

const Navbar = ({ currentPage, setCurrentPage, onOpenInviteModal }) => {
  const { user } = useAuth();
  const { activeBoard } = useBoard();

  const isBoardView = currentPage.startsWith('board-') && activeBoard;

  return (
    <header className="h-16 border-b border-slate-800/80 bg-dark-900/60 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10 w-[calc(100%-16rem)] ml-64">
      {/* Page Title & Breadcrumbs */}
      <div className="flex items-center space-x-4">
        {isBoardView && (
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="p-2 text-slate-400 hover:text-emeraldAccent-400 hover:bg-slate-800/40 rounded-lg transition-all duration-200"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <h1 className="text-lg font-bold text-slate-100">
          {isBoardView ? activeBoard.name : currentPage === 'profile' ? 'Profile Settings' : 'My Boards'}
        </h1>
      </div>

      {/* Action / Context Details */}
      <div className="flex items-center space-x-4">
        {isBoardView && (
          <div className="flex items-center space-x-3">
            {/* Board Members */}
            <div className="flex -space-x-2 overflow-hidden">
              <img
                key={activeBoard.owner._id}
                src={activeBoard.owner.avatar}
                title={`${activeBoard.owner.name} (Owner)`}
                className="inline-block h-8 w-8 rounded-full ring-2 ring-dark-950 object-cover border border-emeraldAccent-500/50"
                alt={activeBoard.owner.name}
              />
              {activeBoard.members?.map((member) => (
                <img
                  key={member._id}
                  src={member.avatar}
                  title={member.name}
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-dark-950 object-cover"
                  alt={member.name}
                />
              ))}
            </div>

            {/* Invite Button */}
            {user && activeBoard.owner._id === user._id && (
              <button
                onClick={onOpenInviteModal}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-emeraldAccent-500/10 text-emeraldAccent-400 hover:bg-emeraldAccent-500/20 transition-all duration-200 text-xs font-semibold border border-emeraldAccent-500/20"
              >
                <Plus size={14} />
                <span>Invite</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
