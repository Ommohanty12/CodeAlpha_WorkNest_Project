import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, FolderKanban, User, CheckSquare } from 'lucide-react';

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', name: 'Boards', icon: FolderKanban },
    { id: 'tasks', name: 'My Tasks', icon: CheckSquare },
    { id: 'profile', name: 'Profile', icon: User },
  ];

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-panel border-r border-slate-800 flex flex-col justify-between z-10">
      <div>
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigoAccent-600 to-indigoAccent-400 flex items-center justify-center shadow-accent-glow">
            <span className="font-black text-xl text-dark-950">W</span>
          </div>
          <div>
            <h1 className="font-extrabold text-lg bg-gradient-to-r from-indigoAccent-400 to-white bg-clip-text text-transparent">WorkNest</h1>
            <p className="text-[10px] text-slate-500 font-medium">OM MOHANTY CREATIONS</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id || (item.id === 'dashboard' && currentPage.startsWith('board-'));
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-indigoAccent-500/10 text-indigoAccent-400 border-l-4 border-indigoAccent-500 font-semibold shadow-glass-glow'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Info & Logout */}
      {user && (
        <div className="p-4 border-t border-slate-800 space-y-4">
          <div className="flex items-center space-x-3 p-2 bg-slate-900/40 rounded-xl border border-slate-800/50">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-full border border-indigoAccent-500/30 object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold truncate text-slate-200">{user.name}</h2>
              <p className="text-xs truncate text-slate-500">{user.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/40 transition-all duration-300 text-sm font-medium"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
