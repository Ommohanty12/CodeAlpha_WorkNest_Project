import React, { useState } from 'react';
import TaskCard from './TaskCard';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';

const Column = ({
  columnId,
  title,
  tasks,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onOpenTaskDetails,
  onRenameColumn,
  onDeleteColumn,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [renameValue, setRenameValue] = useState(title);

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
      // Place task card at the end of the column tasks list
      onUpdateTaskStatus(taskId, columnId, tasks.length);
    }
  };

  const handleDropOnCardSlot = (draggedTaskId, targetTaskId, targetOrder) => {
    if (draggedTaskId !== targetTaskId) {
      onUpdateTaskStatus(draggedTaskId, columnId, targetOrder);
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await onAddTask({
      title: newTitle.trim(),
      columnId,
    });

    setNewTitle('');
    setIsAddingInline(false);
  };

  const handleSaveRename = (e) => {
    e.preventDefault();
    if (renameValue.trim() && renameValue.trim() !== title) {
      onRenameColumn(renameValue.trim());
    }
    setIsEditingTitle(false);
  };

  const handleDeleteColumn = () => {
    if (
      window.confirm(
        `Are you sure you want to delete column "${title}"? This will delete all tasks inside it.`
      )
    ) {
      onDeleteColumn();
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full md:w-80 flex flex-col max-h-[calc(100vh-12rem)] rounded-2xl border bg-dark-900/40 p-4 transition-all duration-300 shrink-0 ${
        isDragOver
          ? 'border-indigoAccent-500/30 bg-indigoAccent-500/5 shadow-glass-glow'
          : 'border-slate-800/80 hover:border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 mb-4 group/header">
        {isEditingTitle ? (
          <form onSubmit={handleSaveRename} className="flex items-center space-x-1.5 flex-1 min-w-0">
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              autoFocus
              className="glass-input px-2 py-1 rounded-lg text-xs text-slate-200 flex-1 min-w-0"
            />
            <button type="submit" className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded">
              <Check size={12} />
            </button>
          </form>
        ) : (
          <div className="flex items-center space-x-2.5 flex-1 min-w-0">
            <h3
              onDoubleClick={() => setIsEditingTitle(true)}
              className="font-bold text-sm text-slate-200 truncate cursor-pointer hover:text-indigoAccent-400 transition-colors"
              title="Double click to rename"
            >
              {title}
            </h3>
            <span className="text-[10px] font-bold bg-slate-800/80 px-2 py-0.5 rounded-full text-slate-400 border border-slate-700/20">
              {tasks.length}
            </span>
            <button
              onClick={() => setIsEditingTitle(true)}
              className="opacity-0 group-hover/header:opacity-100 p-1 text-slate-500 hover:text-slate-300 transition-opacity"
            >
              <Edit2 size={10} />
            </button>
          </div>
        )}

        {/* Delete Column button */}
        <button
          onClick={handleDeleteColumn}
          className="opacity-0 group-hover/header:opacity-100 p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
          title="Delete Column"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Task Cards Scroll Container */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-4 min-h-[150px]">
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onClick={() => onOpenTaskDetails(task)}
            onDelete={onDeleteTask}
            onDropCard={(draggedId) => handleDropOnCardSlot(draggedId, task._id, task.order)}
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
            className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs text-slate-200 focus:text-white"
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
              className="px-3 py-1 text-[10px] font-semibold bg-indigoAccent-500 text-dark-950 rounded-lg transition-colors hover:bg-indigoAccent-600"
            >
              Add
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setIsAddingInline(true)}
          className="mt-3 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl border border-dashed border-slate-800/60 hover:border-indigoAccent-500/20 hover:bg-indigoAccent-500/5 text-xs text-slate-500 hover:text-indigoAccent-400 transition-all duration-200 font-medium"
        >
          <Plus size={14} />
          <span>Add Task</span>
        </button>
      )}
    </div>
  );
};

export default Column;
