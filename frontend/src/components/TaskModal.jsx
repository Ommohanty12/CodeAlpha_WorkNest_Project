import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Calendar, User, MessageSquare, ListTodo, Save } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, task, onUpdate, onAddComment }) => {
  const { allUsers } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' or 'activity'

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'todo');
      setAssignee(task.assignee?._id || '');
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setIsEditing(false);
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleSaveDetails = async () => {
    const res = await onUpdate(task._id, {
      title,
      description,
      status,
      assignee: assignee || null,
      dueDate: dueDate || null,
    });
    if (res.success) {
      setIsEditing(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const res = await onAddComment(task._id, commentText.trim());
    if (res.success) {
      setCommentText('');
    }
  };

  const formatActivityDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/70 backdrop-blur-sm p-4">
      <div className="glass-panel w-full max-w-3xl rounded-2xl overflow-hidden shadow-glass flex flex-col md:flex-row h-[550px] animate-float-slow">
        
        {/* Left Section: Details */}
        <div className="flex-1 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
              <span className="text-[10px] font-bold tracking-widest uppercase bg-slate-800 text-slate-400 px-3 py-1 rounded-full border border-slate-700/20">
                Task Details
              </span>
              <button
                onClick={onClose}
                className="p-1 md:hidden text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Title input */}
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsEditing(true);
                }}
                placeholder="Task Title"
                className="w-full text-lg font-bold bg-transparent border-b border-transparent hover:border-slate-800 focus:border-emeraldAccent-500 text-slate-100 pb-1 focus:outline-none transition-colors"
              />

              {/* Description input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setIsEditing(true);
                  }}
                  placeholder="Describe this task's scope..."
                  rows={4}
                  className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs text-slate-300 focus:text-white resize-none"
                />
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center space-x-1">
                    <User size={10} />
                    <span>Assignee</span>
                  </label>
                  <select
                    value={assignee}
                    onChange={(e) => {
                      setAssignee(e.target.value);
                      setIsEditing(true);
                    }}
                    className="w-full glass-input px-3 py-2 rounded-xl text-xs text-slate-300 focus:text-white"
                  >
                    <option value="">Unassigned</option>
                    {allUsers.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center space-x-1">
                    <Calendar size={10} />
                    <span>Due Date</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      setIsEditing(true);
                    }}
                    className="w-full glass-input px-3 py-2 rounded-xl text-xs text-slate-300 focus:text-white color-scheme-dark"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Save Action Panel */}
          {isEditing && (
            <div className="pt-4 border-t border-slate-800 flex items-center justify-end">
              <button
                onClick={handleSaveDetails}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emeraldAccent-500 hover:bg-emeraldAccent-600 text-dark-950 text-xs font-bold transition-all duration-300 shadow-accent-glow hover:scale-105"
              >
                <Save size={14} />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Comments & Activity tabs */}
        <div className="w-full md:w-80 p-6 flex flex-col justify-between bg-slate-900/10 h-full">
          <div className="flex flex-col h-full min-h-0">
            {/* Headers / Close button for desktop */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex space-x-4 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`pb-1 border-b-2 transition-colors ${
                    activeTab === 'comments'
                      ? 'border-emeraldAccent-500 text-emeraldAccent-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Comments ({task.comments?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('activity')}
                  className={`pb-1 border-b-2 transition-colors ${
                    activeTab === 'activity'
                      ? 'border-emeraldAccent-500 text-emeraldAccent-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Activity
                </button>
              </div>
              <button
                onClick={onClose}
                className="hidden md:block p-1 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/80 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 min-h-0">
              {activeTab === 'comments' ? (
                task.comments?.length === 0 ? (
                  <p className="text-center text-slate-600 text-xs pt-10">No comments yet.</p>
                ) : (
                  task.comments.map((comment) => (
                    <div key={comment._id} className="flex space-x-2.5 items-start p-2 bg-slate-900/30 rounded-xl border border-slate-800/40">
                      <img src={comment.user?.avatar} className="w-6 h-6 rounded-full mt-0.5 object-cover" alt="" />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-bold text-slate-300">{comment.user?.name}</span>
                          <span className="text-[8px] text-slate-500">{formatActivityDate(comment.createdAt)}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )
              ) : (
                task.activities?.length === 0 ? (
                  <p className="text-center text-slate-600 text-xs pt-10">No activity logged.</p>
                ) : (
                  task.activities.map((act) => (
                    <div key={act._id} className="flex items-start space-x-2 text-[10px] p-1.5 hover:bg-slate-800/20 rounded-lg">
                      <img src={act.user?.avatar} className="w-5 h-5 rounded-full mt-0.5" alt="" />
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-400 leading-tight">
                          <span className="font-bold text-slate-300">{act.user?.name}</span> {act.text}
                        </p>
                        <span className="text-[8px] text-slate-500">{formatActivityDate(act.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>

          {/* Comment input footer */}
          {activeTab === 'comments' && (
            <form onSubmit={handlePostComment} className="pt-4 border-t border-slate-800 mt-4 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs text-slate-200"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-emeraldAccent-500 hover:bg-emeraldAccent-600 text-dark-950 transition-colors shadow-sm"
              >
                <MessageSquare size={14} />
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default TaskModal;
