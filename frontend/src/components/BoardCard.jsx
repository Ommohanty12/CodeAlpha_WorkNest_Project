import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Folder, Trash2, Users } from 'lucide-react';

const BoardCard = ({ board, onClick, onDelete }) => {
  const { user } = useAuth();

  const isOwner = user && board.owner?._id === user._id;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${board.name}"?`)) {
      onDelete(board._id);
    }
  };

  return (
    <div
      onClick={onClick}
      className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer flex flex-col justify-between h-48 group relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-emeraldAccent-500/5 rounded-full blur-2xl group-hover:bg-emeraldAccent-500/10 transition-all duration-300" />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 text-emeraldAccent-400 group-hover:scale-110 transition-transform duration-300">
            <Folder size={20} />
          </div>
          {isOwner && (
            <button
              onClick={handleDelete}
              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200"
              title="Delete Board"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        <div>
          <h3 className="font-bold text-slate-100 group-hover:text-emeraldAccent-300 transition-colors duration-200 truncate">
            {board.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {board.description || 'No description provided.'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60 mt-auto">
        <div className="flex items-center space-x-2 text-slate-500">
          <Users size={14} className="text-emeraldAccent-500/60" />
          <span className="text-xs font-semibold text-slate-400">
            {1 + (board.members?.length || 0)} {1 + (board.members?.length || 0) === 1 ? 'member' : 'members'}
          </span>
        </div>
        <div className="text-[10px] px-2.5 py-1 rounded-full bg-slate-800/40 text-slate-400 border border-slate-700/30">
          {isOwner ? 'Owner' : 'Member'}
        </div>
      </div>
    </div>
  );
};

export default BoardCard;
