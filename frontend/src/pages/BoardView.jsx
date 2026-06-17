import React, { useEffect, useState } from 'react';
import { useBoard } from '../context/BoardContext';
import Column from '../components/Column';
import TaskModal from '../components/TaskModal';

const BoardView = ({ boardId }) => {
  const {
    activeBoard,
    activeBoardTasks,
    activeBoardLoading,
    fetchBoardDetails,
    createTask,
    updateTask,
    deleteTask,
    addComment,
  } = useBoard();

  const [selectedTask, setSelectedTask] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Load board tasks on mount/change
  useEffect(() => {
    if (boardId) {
      fetchBoardDetails(boardId);
    }
  }, [boardId]);

  // Keep selectedTask in sync with state changes (e.g. new comments)
  useEffect(() => {
    if (selectedTask && activeBoardTasks) {
      const updated = activeBoardTasks.find((t) => t._id === selectedTask._id);
      if (updated) {
        setSelectedTask(updated);
      }
    }
  }, [activeBoardTasks]);

  if (activeBoardLoading && !activeBoard) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center ml-64">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-emeraldAccent-500/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-emeraldAccent-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!activeBoard) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center ml-64 p-8 text-center">
        <p className="text-slate-500 text-sm">Failed to load board details. It may have been deleted.</p>
      </div>
    );
  }

  // Filter tasks into respective column status arrays
  const todoTasks = activeBoardTasks.filter((t) => t.status === 'todo');
  const inprogressTasks = activeBoardTasks.filter((t) => t.status === 'inprogress');
  const doneTasks = activeBoardTasks.filter((t) => t.status === 'done');

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    await updateTask(taskId, { status: newStatus });
  };

  const handleOpenTaskModal = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setSelectedTask(null);
    setIsTaskModalOpen(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 overflow-x-auto bg-dark-950/20">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Kanban Board Layout */}
        <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-6 overflow-x-auto pb-4">
          
          <Column
            title="To Do"
            status="todo"
            tasks={todoTasks}
            onAddTask={createTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={deleteTask}
            onOpenTaskDetails={handleOpenTaskModal}
          />

          <Column
            title="In Progress"
            status="inprogress"
            tasks={inprogressTasks}
            onAddTask={createTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={deleteTask}
            onOpenTaskDetails={handleOpenTaskModal}
          />

          <Column
            title="Done"
            status="done"
            tasks={doneTasks}
            onAddTask={createTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={deleteTask}
            onOpenTaskDetails={handleOpenTaskModal}
          />

        </div>

      </div>

      {/* Task Details Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={handleCloseTaskModal}
        task={selectedTask}
        onUpdate={updateTask}
        onAddComment={addComment}
      />
    </div>
  );
};

export default BoardView;
