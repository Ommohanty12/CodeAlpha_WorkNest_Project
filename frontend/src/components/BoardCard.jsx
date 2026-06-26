import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Folder, Trash2, Users } from 'lucide-react';

const BoardCard = ({ board, onClick, onDelete }) => {
  const { user } = useAuth();

  const getOwnerId = (owner) => {
    if (!owner) return null;
    if (typeof owner === 'object') {
      return owner._id || owner.id;
    }
    return owner;
  };

  const isOwner = user && getOwnerId(board.owner) === (user._id || user.id);

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${board.name}"?`)) {
      onDelete(board._id);
    }
  };

  const getCategoryStyles = (cat) => {
    switch (cat) {
      case 'Personal':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Study':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'Other':
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      case 'Work':
      default:
        return 'bg-indigoAccent-500/10 text-indigoAccent-400 border-indigoAccent-500/20';
    }
  };

  return (
    <div
      onClick={onClick}
      className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer flex flex-col justify-between h-48 group relative overflow-hidden text-slate-100"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigoAccent-500/5 rounded-full blur-2xl group-hover:bg-indigoAccent-500/10 transition-all duration-300" />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 text-indigoAccent-400 group-hover:scale-110 transition-transform duration-300">
            <Folder size={20} />
          </div>
          {isOwner && (
            <button
              onClick={handleDelete}
              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200"
              title="Delete Board"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        <div>
          <h3 className="font-bold text-slate-100 group-hover:text-indigoAccent-300 transition-colors duration-200 truncate">
            {board.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {board.description || 'No description provided.'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60 mt-auto">
        <div className="flex items-center space-x-3 text-slate-500">
          <div className="flex items-center space-x-1">
            <Users size={14} className="text-indigoAccent-500/60" />
            <span className="text-xs font-semibold text-slate-400">
              {1 + (board.members?.length || 0)}
            </span>
          </div>
          {/* Category Badge */}
          <span className={`text-[9px] px-2 py-0.5 rounded-full border ${getCategoryStyles(board.category)}`}>
            {board.category || 'Work'}
          </span>
        </div>
        <div className="text-[10px] px-2.5 py-1 rounded-full bg-slate-800/40 text-slate-400 border border-slate-700/30">
          {isOwner ? 'Owner' : 'Collaborator'}
        </div>
      </div>
    </div>
  );
};

export default BoardCard;
