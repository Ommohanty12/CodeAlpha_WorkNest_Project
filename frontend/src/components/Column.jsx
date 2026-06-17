import React, { useState } from 'react';
import TaskCard from './TaskCard';
import { Plus, CheckSquare, Clock, CheckCircle } from 'lucide-react';

const Column = ({ title, status, tasks, onAddTask, onUpdateTaskStatus, onDeleteTask, onOpenTaskDetails }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const statusIcons = {
    todo: { icon: CheckSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    inprogress: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    done: { icon: CheckCircle, color: 'text-emeraldAccent-400', bg: 'bg-emeraldAccent-500/10' },
  };

  const IconInfo = statusIcons[status];
  const StatusIcon = IconInfo.icon;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onUpdateTaskStatus(taskId, status);
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    await onAddTask({
      title: newTitle.trim(),
      status: status,
    });
    
    setNewTitle('');
    setIsAddingInline(false);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full md:w-80 flex flex-col max-h-[calc(100vh-12rem)] rounded-2xl border bg-dark-900/40 p-4 transition-all duration-300 ${
        isDragOver
          ? 'border-emeraldAccent-500/30 bg-emeraldAccent-500/5 shadow-glass-glow'
          : 'border-slate-800/80 hover:border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 mb-4">
        <div className="flex items-center space-x-2.5">
          <div className={`p-1.5 rounded-lg ${IconInfo.bg} ${IconInfo.color}`}>
            <StatusIcon size={14} />
          </div>
          <h3 className="font-bold text-sm text-slate-200">{title}</h3>
          <span className="text-[10px] font-bold bg-slate-800/80 px-2 py-0.5 rounded-full text-slate-400 border border-slate-700/20">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Task Cards Container */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-4 min-h-[150px]">
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onClick={() => onOpenTaskDetails(task)}
            onDelete={onDeleteTask}
          />
        ))}
        {tasks.length === 0 && !isAddingInline && (
          <div className="h-24 border border-dashed border-slate-800/60 rounded-xl flex items-center justify-center text-xs text-slate-600">
            No tasks here
          </div>
        )}
      </div>

      {/* Inline Quick Add Footer */}
      {isAddingInline ? (
        <form onSubmit={handleQuickAdd} className="mt-3">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
            className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-slate-200 focus:text-white"
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button
              type="button"
              onClick={() => {
                setIsAddingInline(false);
                setNewTitle('');
              }}
              className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-[10px] font-semibold bg-emeraldAccent-500 text-dark-950 rounded-lg transition-colors hover:bg-emeraldAccent-600"
            >
              Add
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setIsAddingInline(true)}
          className="mt-3 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl border border-dashed border-slate-800/60 hover:border-emeraldAccent-500/20 hover:bg-emeraldAccent-500/5 text-xs text-slate-500 hover:text-emeraldAccent-400 transition-all duration-200 font-medium"
        >
          <Plus size={14} />
          <span>Add Task</span>
        </button>
      )}
    </div>
  );
};

export default Column;
