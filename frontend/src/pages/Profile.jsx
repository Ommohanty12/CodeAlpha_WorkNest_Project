import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldAlert, Key, Briefcase, MapPin, Building2, Code, Save, CheckCircle2, AlertCircle } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    profession: '',
    bio: '',
    location: '',
    company: '',
    skills: '',
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success'|'error', text: '' }

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        profession: user.profession || '',
        bio: user.bio || '',
        location: user.location || '',
        company: user.company || '',
        skills: user.skills ? user.skills.join(', ') : '',
      });
    }
  }, [user]);

  if (!user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const res = await updateProfile({
      name: formData.name,
      profession: formData.profession,
      bio: formData.bio,
      location: formData.location,
      company: formData.company,
      skills: formData.skills,
    });

    setSaving(false);
    if (res.success) {
      setStatus({ type: 'success', text: 'Profile updated successfully!' });
      // Clear status after 3 seconds
      setTimeout(() => setStatus(null), 3000);
    } else {
      setStatus({ type: 'error', text: res.message || 'Failed to update profile' });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 ml-64 bg-dark-950/20">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-outfit">Profile Settings</h2>
          <p className="text-xs text-slate-500 mt-1">Review your user credentials, profession details, and system settings.</p>
        </div>

        {/* Profile Card & Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="glass-panel p-8 rounded-3xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigoAccent-500/5 rounded-full blur-3xl" />
            
            {/* Header Details */}
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-800/80">
              <img
                src={user.avatar}
                alt=""
                className="w-20 h-20 rounded-full border-2 border-indigoAccent-500/40 object-cover shadow-glass-glow"
              />
              <div className="text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-100">{user.name}</h3>
                <p className="text-xs text-indigoAccent-400 font-semibold mt-0.5">
                  {user.profession || 'Project Collaborator'}
                </p>
                {user.company && (
                  <p className="text-[10px] text-slate-400 mt-0.5">At {user.company}</p>
                )}
                <p className="text-[9px] text-slate-500 mt-1.5">Member Account</p>
              </div>
            </div>

            {/* Status Notifications */}
            {status && (
              <div className={`p-4 rounded-xl flex items-center space-x-3 text-xs border ${
                status.type === 'success'
                  ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/5 border-red-500/20 text-red-400'
              }`}>
                {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{status.text}</span>
              </div>
            )}

            {/* Form Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <User size={10} />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50"
                  placeholder="Your Name"
                />
              </div>

              {/* Email Address (Read-Only) */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <Mail size={10} />
                  <span>Email (Cannot change)</span>
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-500 bg-slate-950/20 cursor-not-allowed"
                />
              </div>

              {/* Profession */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <Briefcase size={10} />
                  <span>Profession / Role</span>
                </label>
                <input
                  type="text"
                  name="profession"
                  value={formData.profession}
                  onChange={handleChange}
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50"
                  placeholder="e.g. Lead Designer, Software Engineer"
                />
              </div>

              {/* Company */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <Building2 size={10} />
                  <span>Company / Organization</span>
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50"
                  placeholder="e.g. WorkNest Inc."
                />
              </div>

              {/* Location */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <MapPin size={10} />
                  <span>Location</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50"
                  placeholder="e.g. New York, USA"
                />
              </div>

              {/* Skills */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <Code size={10} />
                  <span>Skills (comma-separated)</span>
                </label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50"
                  placeholder="e.g. React, Node.js, UI/UX"
                />
              </div>

              {/* Bio (Full Width) */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1">
                  <User size={10} />
                  <span>Bio / Description</span>
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={3}
                  className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigoAccent-500/50 resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t border-slate-800/80">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-gradient-to-r from-indigoAccent-500 to-purpleAccent-600 hover:from-indigoAccent-600 hover:to-purpleAccent-700 text-white font-bold text-xs rounded-xl flex items-center space-x-2 transition-all shadow-glass-glow disabled:opacity-50"
              >
                <Save size={14} />
                <span>{saving ? 'Saving...' : 'Save Profile Details'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Security Token Details */}
        <div className="glass-panel p-6 rounded-2xl border-slate-800/80 space-y-3">
          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <Key size={12} />
            <span>Developer Security Token</span>
          </div>
          <div className="w-full glass-input px-4 py-3 rounded-xl text-xs text-slate-500 font-mono truncate select-all">
            {user.token}
          </div>
        </div>

        {/* Developer configuration notices */}
        <div className="glass-panel p-6 rounded-2xl border-indigoAccent-500/10 bg-indigoAccent-500/5 flex items-start space-x-4">
          <div className="p-2 bg-indigoAccent-500/10 rounded-xl text-indigoAccent-400">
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
