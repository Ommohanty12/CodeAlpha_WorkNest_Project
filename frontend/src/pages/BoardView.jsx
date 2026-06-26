import React, { useEffect, useState } from 'react';
import { useBoard } from '../context/BoardContext';
import Column from '../components/Column';
import TaskModal from '../components/TaskModal';
import { Plus } from 'lucide-react';

const BoardView = ({ boardId }) => {
  const {
    activeBoard,
    activeBoardColumns,
    activeBoardTasks,
    activeBoardLoading,
    fetchBoardDetails,
    createColumn,
    updateColumn,
    deleteColumn,
    createTask,
    updateTask,
    deleteTask,
    addComment,
  } = useBoard();

  const [selectedTask, setSelectedTask] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');

  // Load board columns and tasks on mount/change
  useEffect(() => {
    if (boardId) {
      fetchBoardDetails(boardId);
    }
  }, [boardId]);

  // Keep selectedTask in sync with tasks state changes
  useEffect(() => {
    if (selectedTask && activeBoardTasks) {
      const updated = activeBoardTasks.find((t) => t._id === selectedTask._id);
      if (updated) {
        setSelectedTask(updated);
      }
    }
  }, [activeBoardTasks]);

  const handleUpdateTaskColumnOrOrder = async (taskId, columnId, orderIndex) => {
    await updateTask(taskId, {
      columnId,
      order: orderIndex,
    });
  };

  const handleCreateColumn = async (e) => {
    e.preventDefault();
    if (!newColumnName.trim()) return;

    const res = await createColumn(newColumnName.trim());
    if (res.success) {
      setNewColumnName('');
      setIsAddingColumn(false);
    }
  };

  const handleOpenTaskModal = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setSelectedTask(null);
    setIsTaskModalOpen(false);
  };

  if (activeBoardLoading && !activeBoard) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center ml-64 bg-dark-950/20">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-indigoAccent-500/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-indigoAccent-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!activeBoard) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center ml-64 p-8 text-center bg-dark-950/20">
        <p className="text-slate-500 text-sm">Failed to load board details. It may have been deleted.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 overflow-x-auto bg-dark-950/20 text-slate-100">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Columns Horizontal Grid */}
        <div className="flex flex-col md:flex-row items-start space-y-6 md:space-y-0 md:space-x-6 overflow-x-auto pb-6">
          {activeBoardColumns.map((col) => {
            // Filter and sort tasks belonging to this column by order index
            const columnTasks = activeBoardTasks
              .filter((t) => t.column?._id === col._id || t.column === col._id)
              .sort((a, b) => a.order - b.order);

            return (
              <Column
                key={col._id}
                columnId={col._id}
                title={col.name}
                tasks={columnTasks}
                onAddTask={createTask}
                onUpdateTaskStatus={handleUpdateTaskColumnOrOrder}
                onDeleteTask={deleteTask}
                onOpenTaskDetails={handleOpenTaskModal}
                onRenameColumn={(name) => updateColumn(col._id, { name })}
                onDeleteColumn={() => deleteColumn(col._id)}
              />
            );
          })}

          {/* Add Column Trigger */}
          {isAddingColumn ? (
            <form onSubmit={handleCreateColumn} className="w-80 shrink-0 bg-dark-900/40 p-4 rounded-2xl border border-slate-800 space-y-3">
              <input
                type="text"
                placeholder="Column title..."
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                autoFocus
                className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs text-slate-200"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingColumn(false);
                    setNewColumnName('');
                  }}
                  className="px-2.5 py-1 text-[10px] text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 text-[10px] bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 font-bold rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingColumn(true)}
              className="w-80 shrink-0 flex items-center justify-center space-x-2 py-4 rounded-2xl border border-dashed border-slate-800 hover:border-indigoAccent-500/20 hover:bg-indigoAccent-500/5 text-xs text-slate-500 hover:text-indigoAccent-400 transition-all font-semibold"
            >
              <Plus size={16} />
              <span>Add Column</span>
            </button>
          )}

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
