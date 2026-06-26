import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import { X, Calendar, User, MessageSquare, Save, Check, Plus, Tag } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, task, onUpdate, onAddComment }) => {
  const { allUsers } = useAuth();
  const { activeBoardColumns } = useBoard();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState('');
  const [priority, setPriority] = useState('medium');
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [dueDate, setDueDate] = useState('');
  const [labels, setLabels] = useState([]);
  const [newLabelText, setNewLabelText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' or 'activity'

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setColumnId(task.column?._id || task.column || '');
      setPriority(task.priority || 'medium');
      setSelectedAssignees(task.assignees ? task.assignees.map((a) => a._id) : []);
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setLabels(task.labels || []);
      setIsEditing(false);
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleSaveDetails = async () => {
    const res = await onUpdate(task._id, {
      title,
      description,
      columnId,
      priority,
      assignees: selectedAssignees,
      labels,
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

  const toggleAssignee = (userId) => {
    if (selectedAssignees.includes(userId)) {
      setSelectedAssignees((prev) => prev.filter((id) => id !== userId));
    } else {
      setSelectedAssignees((prev) => [...prev, userId]);
    }
    setIsEditing(true);
  };

  const handleAddLabel = () => {
    const cleanLabel = newLabelText.trim();
    if (cleanLabel && !labels.includes(cleanLabel)) {
      setLabels((prev) => [...prev, cleanLabel]);
      setIsEditing(true);
    }
    setNewLabelText('');
  };

  const handleRemoveLabel = (labelToRemove) => {
    setLabels((prev) => prev.filter((l) => l !== labelToRemove));
    setIsEditing(true);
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
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/70 backdrop-blur-sm p-4"
    >
      <div className="glass-panel w-full max-w-3xl rounded-2xl overflow-hidden shadow-glass flex flex-col md:flex-row h-[550px] animate-float-slow text-slate-100">
        
        {/* Left Section: Details */}
        <div className="flex-1 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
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

            {/* Assigner Info */}
            {task.createdBy && (
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40 w-fit">
                <span className="text-slate-500 font-bold uppercase tracking-wider">Assigned By:</span>
                <div className="flex items-center space-x-1.5">
                  <img src={task.createdBy.avatar} className="w-4.5 h-4.5 rounded-full border border-indigoAccent-500/20" alt="" />
                  <span className="font-bold text-indigoAccent-300">{task.createdBy.name}</span>
                  <span className="text-slate-500">({task.createdBy.email})</span>
                </div>
              </div>
            )}

            {/* Title */}
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsEditing(true);
              }}
              placeholder="Task Title"
              className="w-full text-lg font-bold bg-transparent border-b border-transparent hover:border-slate-800 focus:border-indigoAccent-500 text-slate-100 pb-1 focus:outline-none transition-colors"
            />

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Description</label>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setIsEditing(true);
                }}
                placeholder="Describe this task's scope..."
                rows={3}
                className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-slate-300 focus:text-white resize-none"
              />
            </div>

            {/* Labels and Tags input */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center space-x-1">
                <Tag size={10} />
                <span>Task Labels</span>
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="e.g. Bug"
                  value={newLabelText}
                  onChange={(e) => setNewLabelText(e.target.value)}
                  className="glass-input px-3 py-1.5 rounded-lg text-xs text-slate-300 w-32"
                />
                <button
                  type="button"
                  onClick={handleAddLabel}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-indigoAccent-400 rounded-lg border border-slate-700/50"
                >
                  <Plus size={14} />
                </button>
              </div>
              
              {/* Labels list */}
              {labels.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {labels.map((label, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] px-2 py-0.5 bg-slate-900/80 text-slate-300 rounded-lg border border-slate-800 flex items-center space-x-1"
                    >
                      <span>{label}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(label)}
                        className="text-slate-500 hover:text-red-400 font-bold ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Selectors grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Priority Pill Buttons */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Priority</label>
                <div className="flex items-center space-x-1.5 bg-slate-950/30 p-1 rounded-xl border border-slate-800 w-full">
                  {[
                    { id: 'low', label: 'Low', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
                    { id: 'medium', label: 'Medium', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                    { id: 'high', label: 'High', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
                  ].map((p) => {
                    const isSelected = priority === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPriority(p.id);
                          setIsEditing(true);
                        }}
                        className={`flex-1 text-[10px] py-1.5 font-bold uppercase tracking-wider rounded-lg border transition-all ${
                          isSelected
                            ? `${p.color} border-current shadow-sm scale-[1.02]`
                            : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kanban Column Switcher */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Kanban Column</label>
                <select
                  value={columnId}
                  onChange={(e) => {
                    setColumnId(e.target.value);
                    setIsEditing(true);
                  }}
                  className="w-full glass-input px-3 py-2 rounded-xl text-xs text-slate-300 focus:text-white"
                >
                  {activeBoardColumns.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Allocated Workers */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center space-x-1">
                  <span>Assignees</span>
                </label>
                <div className="max-h-24 overflow-y-auto border border-slate-800 bg-slate-950/30 rounded-xl p-2 space-y-1">
                  {allUsers.map((u) => {
                    const isChecked = selectedAssignees.includes(u._id);
                    return (
                      <button
                        type="button"
                        key={u._id}
                        onClick={() => toggleAssignee(u._id)}
                        className={`w-full flex items-center justify-between p-1.5 rounded-lg text-left transition-colors duration-150 ${
                          isChecked ? 'bg-indigoAccent-500/10 text-indigoAccent-400' : 'hover:bg-slate-800/40 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <img src={u.avatar} className="w-5 h-5 rounded-full" alt="" />
                          <span className="text-[10px] font-medium">{u.name}</span>
                        </div>
                        {isChecked && <Check size={10} className="text-indigoAccent-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Due Date */}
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

          {/* Save Action Panel */}
          {isEditing && (
            <div className="pt-4 border-t border-slate-800 flex items-center justify-end mt-4">
              <button
                onClick={handleSaveDetails}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 text-xs font-bold transition-all duration-300 shadow-accent-glow hover:scale-105"
              >
                <Save size={14} />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Comments & Activity tabs */}
        <div className="w-full md:w-80 p-6 flex flex-col justify-between bg-slate-900/10 h-full shrink-0">
          <div className="flex flex-col h-full min-h-0">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex space-x-4 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`pb-1 border-b-2 transition-colors ${
                    activeTab === 'comments'
                      ? 'border-indigoAccent-500 text-indigoAccent-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Comments ({task.comments?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('activity')}
                  className={`pb-1 border-b-2 transition-colors ${
                    activeTab === 'activity'
                      ? 'border-indigoAccent-500 text-indigoAccent-400 font-bold'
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
                className="p-2 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 transition-colors shadow-sm"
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
