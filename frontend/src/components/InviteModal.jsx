import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import { X, Check } from 'lucide-react';

const InviteModal = ({ isOpen, onClose }) => {
  const { allUsers, user } = useAuth();
  const { activeBoard, updateBoard } = useBoard();
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeBoard && activeBoard.members) {
      setSelectedMembers(activeBoard.members.map((m) => m._id));
    }
  }, [activeBoard, isOpen]);

  if (!isOpen || !activeBoard) return null;

  const availableMembers = allUsers.filter(
    (u) => u._id !== activeBoard.owner._id && u._id !== user?._id
  );

  const toggleMember = (memberId) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers((prev) => prev.filter((id) => id !== memberId));
    } else {
      setSelectedMembers((prev) => [...prev, memberId]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    const res = await updateBoard(activeBoard._id, {
      members: selectedMembers,
    });
    setIsSaving(false);

    if (res.success) {
      onClose();
    } else {
      setError(res.message || 'Failed to update board members');
    }
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/70 backdrop-blur-sm p-4"
    >
      <div className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-glass animate-float-slow text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-slate-100">Board Collaborators</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Select users to invite to <span className="text-indigoAccent-400 font-semibold">{activeBoard.name}</span>. Members can view tasks, edit statuses, and write comments.
          </p>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl">
              {error}
            </div>
          )}

          <div className="max-h-60 overflow-y-auto border border-slate-800 bg-slate-950/30 rounded-xl p-2 space-y-1">
            {availableMembers.length === 0 ? (
              <p className="text-xs text-slate-500 p-4 text-center">No other registered users available.</p>
            ) : (
              availableMembers.map((m) => {
                const isChecked = selectedMembers.includes(m._id);
                return (
                  <button
                    type="button"
                    key={m._id}
                    onClick={() => toggleMember(m._id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all ${
                      isChecked ? 'bg-indigoAccent-500/10 text-indigoAccent-400' : 'hover:bg-slate-800/40 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img src={m.avatar} className="w-7 h-7 rounded-full object-cover" alt="" />
                      <div>
                        <span className="text-xs font-semibold block">{m.name}</span>
                        <span className="text-[10px] text-slate-500 block">{m.email}</span>
                      </div>
                    </div>
                    {isChecked && <Check size={14} className="text-indigoAccent-400" />}
                  </button>
                );
              })
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2.5 text-xs font-semibold bg-indigoAccent-500 hover:bg-indigoAccent-600 disabled:opacity-50 text-dark-950 rounded-xl transition-all duration-300 shadow-accent-glow hover:scale-105"
            >
              {isSaving ? 'Saving...' : 'Save Collaborators'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;
