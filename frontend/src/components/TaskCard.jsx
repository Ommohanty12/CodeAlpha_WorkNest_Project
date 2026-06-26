import React from 'react';
import { Calendar, MessageSquare, Trash2, ShieldAlert } from 'lucide-react';

const TaskCard = ({ task, onClick, onDelete, onDropCard }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId) {
      onDropCard(draggedId);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(task._id);
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'low':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'medium':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={onClick}
      className="glass-panel p-4 rounded-xl cursor-grab active:cursor-grabbing hover:border-indigoAccent-500/20 hover:bg-slate-800/25 transition-all duration-200 shadow-sm relative group overflow-hidden"
    >
      {/* Visual Accent */}
      {isOverdue && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-500/70" />
      )}

      <div className="space-y-2.5">
        <div className="flex items-start justify-between">
          <h4 className="text-sm font-semibold text-slate-200 line-clamp-1 leading-snug group-hover:text-indigoAccent-300 transition-colors duration-150">
            {task.title}
          </h4>
          <button
            onClick={handleDelete}
            className="p-1 text-slate-500 hover:text-red-400 rounded-md hover:bg-red-500/10 transition-all duration-150"
            title="Delete Task"
          >
            <Trash2 size={13} />
          </button>
        </div>

        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Labels/Tags Grid */}
        {task.labels && task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {task.labels.map((label, idx) => (
              <span
                key={idx}
                className="text-[8px] px-1.5 py-0.5 bg-slate-900/60 text-slate-400 rounded-md border border-slate-800"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {/* Card Footer details */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 mt-2">
          <div className="flex items-center space-x-2.5 text-slate-500">
            {/* Priority Badge */}
            <span
              className={`text-[8px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getPriorityStyle(
                task.priority
              )}`}
            >
              {task.priority || 'medium'}
            </span>

            {/* Due Date Indicator */}
            {task.dueDate && (
              <div
                className={`flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full border ${
                  isOverdue
                    ? 'bg-red-500/5 border-red-500/20 text-red-400'
                    : 'bg-slate-800/40 border-slate-700/50 text-slate-400'
                }`}
              >
                <Calendar size={10} />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}

            {/* Comments count */}
            {task.comments?.length > 0 && (
              <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                <MessageSquare size={10} />
                <span>{task.comments.length}</span>
              </div>
            )}
          </div>

          {/* Overlapping Assignees Avatars */}
          <div className="flex -space-x-1.5 overflow-hidden">
            {task.assignees && task.assignees.length > 0 ? (
              task.assignees.map((assignee) => (
                <img
                  key={assignee._id}
                  src={assignee.avatar}
                  title={`Assigned to ${assignee.name}`}
                  className="w-6 h-6 rounded-full border border-slate-950 object-cover shadow-sm"
                  alt={assignee.name}
                />
              ))
            ) : (
              <div className="w-6 h-6 rounded-full border border-dashed border-slate-700 flex items-center justify-center text-[8px] text-slate-500 font-bold" title="Unassigned">
                +
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
