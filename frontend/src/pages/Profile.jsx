import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldAlert, Key } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 bg-dark-950/20">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Profile Management</h2>
          <p className="text-xs text-slate-500 mt-1">Review your user credentials and system settings.</p>
        </div>

        {/* Profile Details Card */}
        <div className="glass-panel p-8 rounded-3xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emeraldAccent-500/5 rounded-full blur-3xl" />
          
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-800">
            <img
              src={user.avatar}
              alt=""
              className="w-20 h-20 rounded-full border-2 border-emeraldAccent-500/40 object-cover shadow-glass-glow"
            />
            <div className="text-center sm:text-left">
              <h3 className="text-lg font-bold text-slate-100">{user.name}</h3>
              <p className="text-xs text-emeraldAccent-400 font-semibold mt-0.5">Developer Account</p>
              <p className="text-[10px] text-slate-500 mt-1">Member since Jun 2026</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                <User size={10} />
                <span>Full Name</span>
              </span>
              <div className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-300">
                {user.name}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                <Mail size={10} />
                <span>Email Address</span>
              </span>
              <div className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-300">
                {user.email}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                <Key size={10} />
                <span>Security Token</span>
              </span>
              <div className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-500 font-mono truncate select-all">
                {user.token}
              </div>
            </div>
          </div>
        </div>

        {/* Developer configuration notices */}
        <div className="glass-panel p-6 rounded-2xl border-emeraldAccent-500/10 bg-emeraldAccent-500/5 flex items-start space-x-4">
          <div className="p-2 bg-emeraldAccent-500/10 rounded-xl text-emeraldAccent-400">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-200">System Integration Details</h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              WorkNest is running with a modular MVC API on port 5000 connected to MongoDB. Your session is protected by JWT tokens stored in your browser's local storage.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
