import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import { Plus, ArrowLeft, Trash2 } from 'lucide-react';

const Navbar = ({ currentPage, setCurrentPage, onOpenInviteModal }) => {
  const { user } = useAuth();
  const { activeBoard, deleteBoard } = useBoard();

  const isBoardView = currentPage.startsWith('board-') && activeBoard;

  const getOwnerId = (owner) => {
    if (!owner) return null;
    if (typeof owner === 'object') {
      return owner._id || owner.id;
    }
    return owner;
  };

  const isOwner = user && activeBoard && getOwnerId(activeBoard.owner) === (user._id || user.id);

  const handleDeleteBoard = async () => {
    if (window.confirm(`Are you sure you want to delete "${activeBoard.name}"? This will delete all columns and tasks inside it.`)) {
      const res = await deleteBoard(activeBoard._id);
      if (res.success) {
        setCurrentPage('dashboard');
      } else {
        alert(res.message || 'Failed to delete project');
      }
    }
  };

  const getPageHeader = () => {
    if (isBoardView) return activeBoard.name;
    if (currentPage === 'profile') return 'Profile Settings';
    if (currentPage === 'tasks') return 'My Task Portal';
    return 'My Boards';
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-dark-900/60 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10 w-[calc(100%-16rem)] ml-64">
      {/* Page Title & Breadcrumbs */}
      <div className="flex items-center space-x-4">
        {isBoardView && (
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="p-2 text-slate-400 hover:text-indigoAccent-400 hover:bg-slate-800/40 rounded-lg transition-all duration-200"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <h1 className="text-lg font-bold text-slate-100">{getPageHeader()}</h1>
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
                className="inline-block h-8 w-8 rounded-full ring-2 ring-dark-950 object-cover border border-indigoAccent-500/50"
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

            {/* Action Buttons (Invite & Delete) */}
            {user && isOwner && (
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={onOpenInviteModal}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-indigoAccent-500/10 text-indigoAccent-400 hover:bg-indigoAccent-500/20 transition-all duration-200 text-xs font-semibold border border-indigoAccent-500/20"
                >
                  <Plus size={14} />
                  <span>Invite</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeleteBoard}
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200 border border-slate-800/80 hover:border-red-500/20"
                  title="Delete Project Workspace"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
