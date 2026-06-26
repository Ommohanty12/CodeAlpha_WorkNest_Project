import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Check } from 'lucide-react';

const BoardModal = ({ isOpen, onClose, onCreate }) => {
  const { allUsers, user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Work');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const availableMembers = allUsers.filter((u) => u._id !== user?._id);
  const categoriesList = ['Work', 'Personal', 'Study', 'Other'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Board name is required');
      return;
    }

    const res = await onCreate({
      name: name.trim(),
      description: description.trim(),
      category: category,
      members: selectedMembers,
    });

    if (res.success) {
      setName('');
      setDescription('');
      setCategory('Work');
      setSelectedMembers([]);
      setError('');
      onClose();
    } else {
      setError(res.message || 'Failed to create board');
    }
  };

  const toggleMember = (memberId) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers((prev) => prev.filter((id) => id !== memberId));
    } else {
      setSelectedMembers((prev) => [...prev, memberId]);
    }
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/70 backdrop-blur-sm p-4"
    >
      <div className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden shadow-glass animate-float-slow text-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-slate-100">Create New Project Board</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors duration-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Board Name</label>
            <input
              type="text"
              placeholder="e.g. Q3 Marketing Campaign"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass-input px-4 py-3 rounded-xl text-slate-200 focus:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Description */}
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
              <textarea
                placeholder="Provide goals..."
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full glass-input px-4 py-3 rounded-xl text-slate-200 resize-none focus:text-white"
              />
            </div>

            {/* Category Pill Buttons */}
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Project Category</label>
              <div className="flex bg-slate-950/30 p-1.5 rounded-xl border border-slate-800 w-full gap-1.5">
                {categoriesList.map((cat) => {
                  const isSelected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex-1 text-[10px] py-2 font-bold rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-indigoAccent-500/10 text-indigoAccent-400 border-indigoAccent-500/40 shadow-sm'
                          : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Members Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Invite Team Members</label>
            <div className="max-h-40 overflow-y-auto border border-slate-800 bg-slate-950/30 rounded-xl p-2 space-y-1">
              {availableMembers.length === 0 ? (
                <p className="text-xs text-slate-500 p-2 text-center">No other users found in system.</p>
              ) : (
                availableMembers.map((member) => {
                  const isChecked = selectedMembers.includes(member._id);
                  return (
                    <button
                      type="button"
                      key={member._id}
                      onClick={() => toggleMember(member._id)}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors duration-150 ${
                        isChecked ? 'bg-indigoAccent-500/10 text-indigoAccent-400' : 'hover:bg-slate-800/40 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <img src={member.avatar} className="w-6 h-6 rounded-full" alt="" />
                        <span className="text-xs font-medium">{member.name}</span>
                      </div>
                      {isChecked && <Check size={14} className="text-indigoAccent-400" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-400 hover:text-slate-100 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 rounded-xl transition-all duration-300 shadow-accent-glow hover:scale-105"
            >
              Create Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BoardModal;
