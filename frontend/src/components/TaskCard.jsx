import React from 'react';
import { Calendar, MessageSquare, Trash2, CheckCircle2 } from 'lucide-react';

const TaskCard = ({ task, onClick, onDelete }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task._id);
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      className="glass-panel p-4 rounded-xl cursor-grab active:cursor-grabbing hover:border-emeraldAccent-500/20 hover:bg-slate-800/25 transition-all duration-200 shadow-sm relative group overflow-hidden"
    >
      {/* Visual Accent for Overdue Tasks */}
      {isOverdue && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-500/70" />
      )}
      {task.status === 'done' && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-emeraldAccent-500/50" />
      )}

      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <h4 className={`text-sm font-semibold text-slate-200 line-clamp-1 leading-snug group-hover:text-emeraldAccent-300 transition-colors duration-150 ${task.status === 'done' ? 'line-through text-slate-500' : ''}`}>
            {task.title}
          </h4>
          <button
            onClick={handleDelete}
            className="p-1 text-slate-500 hover:text-red-400 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-500/10 transition-all duration-150"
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

        {/* Card Footer details */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 mt-2">
          <div className="flex items-center space-x-3 text-slate-500">
            {/* Due Date Indicator */}
            {task.dueDate && (
              <div
                className={`flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full border ${
                  task.status === 'done'
                    ? 'bg-emeraldAccent-500/5 border-emeraldAccent-500/20 text-emeraldAccent-400'
                    : isOverdue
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

          {/* Assignee Avatar */}
          {task.assignee ? (
            <img
              src={task.assignee.avatar}
              title={`Assigned to ${task.assignee.name}`}
              className="w-6 h-6 rounded-full border border-slate-700 object-cover"
              alt=""
            />
          ) : (
            <div className="w-6 h-6 rounded-full border border-dashed border-slate-700 flex items-center justify-center text-[8px] text-slate-500 font-bold" title="Unassigned">
              +
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
