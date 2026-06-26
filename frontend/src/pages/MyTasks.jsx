import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { CheckSquare, Clock, CheckCircle, FolderOpen } from 'lucide-react';

const MyTasks = () => {
  const { token, user } = useAuth();
  const { updateTask, addComment } = useBoard();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [assignmentFilter, setAssignmentFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const API_URL = 'http://localhost:5000/api';

  const fetchMyTasks = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/tasks/my`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.error('Error fetching personal tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, [token]);

  // Keep selectedTask updated if task details change in state
  useEffect(() => {
    if (selectedTask && tasks) {
      const updated = tasks.find((t) => t._id === selectedTask._id);
      if (updated) {
        setSelectedTask(updated);
      }
    }
  }, [tasks]);

  const handleUpdateTaskStatus = async (taskId, newColumnName) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) =>
        t._id === taskId
          ? {
              ...t,
              column: {
                ...(t.column || {}),
                name: newColumnName,
              },
            }
          : t
      )
    );

    const res = await updateTask(taskId, { columnName: newColumnName });
    if (!res.success) {
      // Rollback on failure
      fetchMyTasks();
    } else {
      // Synchronize with backend for exact ObjectId mapping
      fetchMyTasks();
    }
  };

  const handleUpdateTaskDetails = async (taskId, updateData) => {
    const res = await updateTask(taskId, updateData);
    if (res.success) {
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data : t))
      );
    }
    return res;
  };

  const handleAddComment = async (taskId, commentText) => {
    const res = await addComment(taskId, commentText);
    if (res.success) {
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data : t))
      );
    }
    return res;
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        setIsTaskModalOpen(false);
        setSelectedTask(null);
      }
    }
  };

  const handleOpenTaskModal = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleDragOver = (e, column) => {
    e.preventDefault();
    setDraggedColumn(column);
  };

  const handleDragLeave = () => {
    setDraggedColumn(null);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    setDraggedColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      handleUpdateTaskStatus(taskId, status);
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center ml-64 bg-dark-950/20">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-indigoAccent-500/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-indigoAccent-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const getColumnConfig = (name) => {
    const lower = name.toLowerCase();
    if (lower === 'to do' || lower === 'todo') {
      return {
        color: 'text-blue-400',
        bg: 'bg-blue-500/10',
        icon: CheckSquare,
      };
    }
    if (lower === 'in progress' || lower === 'inprogress' || lower === 'doing') {
      return {
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        icon: Clock,
      };
    }
    if (lower === 'done' || lower === 'complete' || lower === 'completed') {
      return {
        color: 'text-violet-400',
        bg: 'bg-violet-500/10',
        icon: CheckCircle,
      };
    }
    return {
      color: 'text-indigoAccent-400',
      bg: 'bg-indigoAccent-500/10',
      icon: FolderOpen,
    };
  };

  const defaultColNames = ['To Do', 'In Progress', 'Done'];
  
  // Filter tasks based on selected Assignment Filter and Category Filter
  const filteredTasks = tasks.filter((t) => {
    // 1. Assignment Filter
    const isAssignedToMe = t.assignees?.some((a) => (a._id || a) === user?._id);
    const isCreatedByMe = (t.createdBy?._id || t.createdBy) === user?._id;

    if (assignmentFilter === 'to-me' && !isAssignedToMe) return false;
    if (assignmentFilter === 'by-me' && !isCreatedByMe) return false;

    // 2. Category Filter
    const boardCategory = t.board?.category || 'Work';
    if (categoryFilter !== 'All' && boardCategory !== categoryFilter) return false;

    return true;
  });

  // Extract unique column names from task list, skipping defaults (case-insensitive)
  const taskColNames = filteredTasks
    .map((t) => t.column?.name || 'Unassigned')
    .filter((name) => !defaultColNames.some((d) => d.toLowerCase() === name.toLowerCase()));
  
  const uniqueTaskColNames = Array.from(new Set(taskColNames));
  const allColumnNames = [...defaultColNames, ...uniqueTaskColNames];

  const columns = allColumnNames.map((name) => {
    const config = getColumnConfig(name);
    const colTasks = filteredTasks.filter(
      (t) => (t.column?.name || 'Unassigned').toLowerCase() === name.toLowerCase()
    );
    return {
      title: name,
      status: name,
      tasks: colTasks,
      ...config,
    };
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 bg-dark-950/20">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Details */}
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-outfit">My Task Portal</h2>
          <p className="text-xs text-slate-500 mt-1">
            View, track, and update all tasks allocated to you or provided by you across all project boards.
          </p>
        </div>

        {/* Filters and Search toolbar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 pb-4 border-b border-slate-800/60">
          {/* Assignment Pills */}
          <div className="flex items-center space-x-2">
            {[
              { id: 'all', label: 'All Tasks' },
              { id: 'to-me', label: 'Assigned to Me' },
              { id: 'by-me', label: 'Assigned by Me' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setAssignmentFilter(p.id)}
                className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-all border ${
                  assignmentFilter === p.id
                    ? 'bg-gradient-to-r from-indigoAccent-500 to-purpleAccent-600 border-indigoAccent-500/50 text-white shadow-glass-glow'
                    : 'bg-dark-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center space-x-1.5 bg-dark-950/40 p-1 rounded-xl border border-slate-800/80">
            {['All', 'Personal', 'Work', 'Study', 'Other'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  categoryFilter === cat
                    ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700/30 font-bold'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Columns Grid */}
        <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-6 overflow-x-auto pb-4">
          {columns.map((col) => {
            const StatusIcon = col.icon;
            const isColumnOver = draggedColumn === col.status;
            return (
              <div
                key={col.status}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.status)}
                className={`w-full md:w-80 flex flex-col max-h-[calc(100vh-12rem)] rounded-2xl border bg-dark-900/40 p-4 transition-all duration-300 ${
                  isColumnOver
                    ? 'border-indigoAccent-500/30 bg-indigoAccent-500/5 shadow-glass-glow'
                    : 'border-slate-800/80 hover:border-slate-800'
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/60 mb-4">
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-1.5 rounded-lg ${col.bg} ${col.color}`}>
                      <StatusIcon size={14} />
                    </div>
                    <h3 className="font-bold text-sm text-slate-200">{col.title}</h3>
                    <span className="text-[10px] font-bold bg-slate-800/80 px-2 py-0.5 rounded-full text-slate-400 border border-slate-700/20">
                      {col.tasks.length}
                    </span>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-4 min-h-[150px]">
                  {col.tasks.map((task) => (
                    <div key={task._id} className="relative group">
                      <TaskCard
                        task={task}
                        onClick={() => handleOpenTaskModal(task)}
                        onDelete={handleDeleteTask}
                      />
                      {/* Project Tag */}
                      {task.board && (
                        <div className="absolute top-2 right-2 flex items-center space-x-1 px-2 py-0.5 bg-slate-900/90 text-[8px] text-slate-400 rounded-md border border-slate-800 pointer-events-none group-hover:opacity-0 transition-opacity">
                          <FolderOpen size={8} className="text-indigoAccent-400" />
                          <span className="max-w-[70px] truncate">{task.board.name}</span>
                          <span className="text-[7px] text-indigoAccent-400 font-bold uppercase ml-1 border-l border-slate-800/80 pl-1">
                            {task.board.category || 'Work'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                  {col.tasks.length === 0 && (
                    <div className="h-24 border border-dashed border-slate-800/60 rounded-xl flex items-center justify-center text-xs text-slate-600">
                      No tasks allocated
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Task detail modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onUpdate={handleUpdateTaskDetails}
        onAddComment={handleAddComment}
      />
    </div>
  );
};

export default MyTasks;
