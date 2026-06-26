import React, { useEffect, useState } from 'react';
import { ArrowRight, LayoutDashboard, Share2, Shield, Sparkles } from 'lucide-react';

const Landing = ({ setCurrentPage }) => {
  const [activeCardIndex, setActiveCardIndex] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCardIndex((prev) => (prev === 2 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      title: 'Trello-Style Kanban',
      desc: 'Seamlessly organize tasks between To Do, In Progress, and Done using smooth drag-and-drop interactions.',
      icon: LayoutDashboard,
    },
    {
      title: 'Real-Time Updates',
      desc: 'Collaborate with your team instantly. Workspace updates, moves, and comments sync live across active tabs.',
      icon: Share2,
    },
    {
      title: 'JWT Authentication',
      desc: 'Keep project files and boards secure with standard JWT authorization headers and encrypted passwords.',
      icon: Shield,
    },
    {
      title: 'Premium SaaS Aesthetics',
      desc: 'An immersive experience featuring premium dark themes, neon indigo accents, glassmorphic panels, and soft shadows.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col relative overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigoAccent-500/10 rounded-full blur-3xl animate-float-slow -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigoAccent-600/5 rounded-full blur-3xl -z-10" />

      {/* Landing Navbar */}
      <header className="h-20 border-b border-slate-800/40 bg-dark-950/20 backdrop-blur-md sticky top-0 z-50 px-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigoAccent-600 to-indigoAccent-400 flex items-center justify-center shadow-accent-glow">
            <span className="font-black text-xl text-dark-950">W</span>
          </div>
          <div>
            <h1 className="font-extrabold text-lg bg-gradient-to-r from-indigoAccent-400 to-white bg-clip-text text-transparent">WorkNest</h1>
            <p className="text-[10px] text-slate-500 font-medium">OM MOHANTY CREATIONS</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setCurrentPage('login')}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-100 transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => setCurrentPage('register')}
            className="px-5 py-2.5 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 text-xs font-bold transition-all duration-300 shadow-accent-glow hover:scale-105"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 pt-16 pb-20 max-w-5xl mx-auto space-y-8 relative">
        <div className="space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-indigoAccent-400 uppercase tracking-widest">
            <Sparkles size={12} />
            <span>Next-Generation Workspaces</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-slate-100 max-w-3xl">
            The workspace where ideas turn into <span className="bg-gradient-to-r from-indigoAccent-400 to-indigoAccent-300 bg-clip-text text-transparent">reality</span>.
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed pt-2">
            WorkNest brings all your tasks, boards, and team members together in one place. Streamline your project management with Trello-style Kanban boards, real-time collaboration, and premium glassmorphic interfaces.
          </p>
        </div>

        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => setCurrentPage('register')}
            className="flex items-center space-x-2 px-7 py-4 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 text-dark-950 font-bold transition-all duration-300 shadow-accent-glow hover:scale-105 text-sm"
          >
            <span>Get Started for Free</span>
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => setCurrentPage('login')}
            className="px-6 py-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 transition-all duration-200 text-slate-300 text-sm font-semibold hover:text-white"
          >
            View Demo Workspace
          </button>
        </div>

        {/* Animated Mock Kanban Board Illustration */}
        <div className="w-full max-w-3xl glass-panel p-6 rounded-3xl border-slate-800 shadow-glass select-none mt-12 relative group">
          <div className="absolute -top-3 left-6 px-3 py-1 rounded-full bg-dark-900 text-[9px] font-bold text-slate-500 border border-slate-800 uppercase tracking-wider">
            Live Product Demo
          </div>
          
          <div className="grid grid-cols-3 gap-4 pt-4 text-left">
            {/* Column 1: To Do */}
            <div className="bg-dark-950/40 p-3 rounded-2xl border border-slate-800/60 space-y-3">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                <span className="text-[11px] font-bold text-slate-400">To Do</span>
                <span className="text-[9px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded-full font-bold ml-auto">
                  {activeCardIndex === 0 ? '2' : '1'}
                </span>
              </div>
              <div className="space-y-2">
                <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm">
                  Research user personas
                </div>
                {activeCardIndex === 0 && (
                  <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm transition-all duration-500 transform translate-y-0 opacity-100">
                    Draft API endpoints
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: In Progress */}
            <div className="bg-dark-950/40 p-3 rounded-2xl border border-slate-800/60 space-y-3">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-[11px] font-bold text-slate-400">In Progress</span>
                <span className="text-[9px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded-full font-bold ml-auto">
                  {activeCardIndex === 1 ? '2' : '1'}
                </span>
              </div>
              <div className="space-y-2">
                <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm">
                  Design dark theme layout
                </div>
                {activeCardIndex === 1 && (
                  <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm transition-all duration-500 transform translate-y-0 opacity-100">
                    Set up Socket.io server
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Done */}
            <div className="bg-dark-950/40 p-3 rounded-2xl border border-slate-800/60 space-y-3">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                <span className="w-2 h-2 rounded-full bg-indigoAccent-400" />
                <span className="text-[11px] font-bold text-slate-400">Done</span>
                <span className="text-[9px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded-full font-bold ml-auto">
                  {activeCardIndex === 2 ? '2' : '1'}
                </span>
              </div>
              <div className="space-y-2">
                <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm line-through text-slate-500">
                  Initialize Vite app
                </div>
                {activeCardIndex === 2 && (
                  <div className="p-3 bg-slate-900/55 rounded-xl border border-slate-800/40 text-[11px] font-medium text-slate-300 shadow-sm line-through text-slate-500 transition-all duration-500 transform translate-y-0 opacity-100">
                    Draft API endpoints
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="bg-dark-900/30 border-t border-slate-800/40 py-20 px-8">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black text-slate-100">Productive project management</h3>
            <p className="text-xs text-slate-500">Every feature is built to give your team speed and visual clarity.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div key={idx} className="glass-panel p-6 rounded-2xl flex space-x-4 border-slate-800/60 hover:border-slate-800 transition-all">
                  <div className="p-3 bg-indigoAccent-500/10 text-indigoAccent-400 rounded-xl h-fit">
                    <Icon size={20} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-slate-200">{f.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-slate-600 border-t border-slate-900 mt-auto">
        <p>© 2026 WorkNest. Created by Om Mohanty. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default Landing;
