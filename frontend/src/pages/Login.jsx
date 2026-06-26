import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, ArrowRight, ArrowLeft } from 'lucide-react';

const Login = ({ setCurrentPage }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setCurrentPage('dashboard');
    } else {
      setError(res.message || 'Invalid credentials');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-dark-950">
      {/* Back to Home Button */}
      <button
        type="button"
        onClick={() => setCurrentPage('landing')}
        className="absolute top-6 left-6 z-20 flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-indigoAccent-500/30 text-slate-400 hover:text-indigoAccent-400 transition-all duration-200 text-xs font-semibold backdrop-blur-md"
      >
        <ArrowLeft size={14} />
        <span>Back to Home</span>
      </button>

      {/* Background Decorative Glowing Shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigoAccent-500/10 rounded-full blur-3xl animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigoAccent-600/5 rounded-full blur-3xl animate-float-slower" />

      {/* Login Card */}
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl shadow-glass border-slate-800/80 relative z-10">
        
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-indigoAccent-600 to-indigoAccent-400 flex items-center justify-center shadow-accent-glow mb-4">
            <span className="font-black text-2xl text-dark-950">W</span>
          </div>
          <h2 className="text-2xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Welcome back to WorkNest
          </h2>
          <p className="text-slate-500 text-xs mt-1.5 font-medium">
            Manage boards, assign tasks, collaborate in real-time.
          </p>
        </div>

        {error && (
          <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl mb-5 text-center font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full glass-input pl-11 pr-4 py-3.5 rounded-xl text-xs text-slate-200 focus:text-white"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock size={16} />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass-input pl-11 pr-4 py-3.5 rounded-xl text-xs text-slate-200 focus:text-white"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-indigoAccent-500 hover:bg-indigoAccent-600 disabled:opacity-50 text-dark-950 font-bold transition-all duration-300 shadow-accent-glow hover:scale-[1.02] text-xs uppercase tracking-wider"
          >
            {loading ? (
              <span>Signing In...</span>
            ) : (
              <>
                <LogIn size={15} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Footer Redirect */}
        <div className="mt-8 text-center border-t border-slate-800/60 pt-6">
          <p className="text-xs text-slate-500">
            Don't have a WorkNest account?{' '}
            <button
              onClick={() => setCurrentPage('register')}
              className="text-indigoAccent-400 hover:text-indigoAccent-300 font-bold inline-flex items-center space-x-1 hover:underline"
            >
              <span>Create one now</span>
              <ArrowRight size={10} />
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
