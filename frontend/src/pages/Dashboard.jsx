import React, { useEffect, useState } from 'react';
import { useBoard } from '../context/BoardContext';
import BoardCard from '../components/BoardCard';
import BoardModal from '../components/BoardModal';
import { Plus, FolderKanban, Search } from 'lucide-react';

const Dashboard = ({ setCurrentPage }) => {
  const { boards, fetchBoards, createBoard, deleteBoard, boardsLoading } = useBoard();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Work', 'Personal', 'Study', 'Other'];

  // Load boards with active search and category filters
  useEffect(() => {
    fetchBoards(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 bg-dark-950/20 text-slate-100">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Details */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-xl font-bold text-slate-100">Project Workspaces</h2>
            <p className="text-xs text-slate-500 mt-1">Select a workspace board or spawn a new one to organize tasks.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 text-xs font-bold transition-all duration-300 shadow-accent-glow hover:scale-105 self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>New Board</span>
          </button>
        </div>

        {/* Search and Category Filters Panel */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 pb-4 border-b border-slate-800/60">
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Search size={15} />
            </span>
            <input
              type="text"
              placeholder="Search boards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-xs text-slate-200 focus:text-white"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                  selectedCategory === cat
                    ? 'bg-indigoAccent-500/10 border-indigoAccent-500/30 text-indigoAccent-400 shadow-glass-glow'
                    : 'border-slate-800/40 bg-slate-900/30 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Indicator */}
        {boardsLoading && boards.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 border-4 border-indigoAccent-500/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-t-indigoAccent-500 rounded-full animate-spin" />
            </div>
          </div>
        ) : (
          /* Boards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* New Board Action Card */}
            <div
              onClick={() => setIsModalOpen(true)}
              className="border border-dashed border-slate-800/80 hover:border-indigoAccent-500/40 bg-slate-900/10 hover:bg-indigoAccent-500/5 p-6 rounded-2xl cursor-pointer flex flex-col items-center justify-center h-48 group transition-all duration-300"
            >
              <div className="p-3.5 rounded-full bg-slate-800/60 border border-slate-700/50 text-slate-500 group-hover:text-indigoAccent-400 group-hover:scale-110 transition-all duration-300 mb-3">
                <Plus size={22} />
              </div>
              <span className="text-xs font-bold text-slate-400 group-hover:text-slate-200 transition-colors">
                Create Workspace
              </span>
            </div>

            {/* List Boards */}
            {boards.map((board) => (
              <BoardCard
                key={board._id}
                board={board}
                onClick={() => setCurrentPage(`board-${board._id}`)}
                onDelete={deleteBoard}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!boardsLoading && boards.length === 0 && (
          <div className="glass-panel rounded-2xl p-12 text-center max-w-md mx-auto space-y-4 border-slate-800/50 mt-12">
            <div className="w-14 h-14 bg-slate-900/80 rounded-2xl flex items-center justify-center mx-auto text-slate-600 border border-slate-800">
              <FolderKanban size={26} />
            </div>
            <div>
              <h3 className="font-bold text-slate-200">No workspaces found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                {searchQuery || selectedCategory !== 'All'
                  ? 'No workspaces matched your search filter parameters.'
                  : 'You do not have any boards yet. Create a board to start organizing.'}
              </p>
            </div>
            {(searchQuery || selectedCategory !== 'All') ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all duration-200"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-5 py-2.5 bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm"
              >
                Create First Board
              </button>
            )}
          </div>
        )}

      </div>

      {/* Board Creation Modal */}
      <BoardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={createBoard}
      />
    </div>
  );
};

export default Dashboard;
