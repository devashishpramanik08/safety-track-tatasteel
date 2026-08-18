/**
 * Signup — Enterprise dark registration page
 * Preserves all existing registration logic exactly as-is
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import {
  ShieldAlert, Eye, EyeOff, AlertCircle,
  User, Mail, Lock, Briefcase, Hash, Shield,
} from 'lucide-react';
import toast from 'react-hot-toast';

const DEPARTMENTS = [
  'Blast Furnace', 'Steel Melting Shop', 'Hot Strip Mill', 'Cold Rolling Mill',
  'Coke Oven', 'Sinter Plant', 'Wire Rod Mill', 'Utilities',
  'Maintenance', 'Safety & Health', 'HR & Admin', 'IT',
];

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'employee',
    department: '', employeeId: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.user, data.token);
      toast.success('Account created successfully!');
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg min-h-screen flex items-center justify-center p-4 py-8">
      {/* Animated orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #2563EB 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)' }} />
      </div>

      <div className="relative w-full max-w-lg z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-panel p-8"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
              style={{
                background: 'linear-gradient(135deg, #1D4ED8, #2563EB)',
                boxShadow: '0 0 24px rgba(37,99,235,0.4)',
              }}
            >
              <ShieldAlert size={26} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
              CREATE ACCOUNT
            </h1>
            <p className="text-slate-500 text-xs mt-1">Register for SafetyTrack · Tata Steel EHS</p>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-center gap-2 rounded-lg px-4 py-3 mb-4"
              style={{ background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)' }}
            >
              <AlertCircle size={14} className="text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name + Employee ID */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Full Name *</label>
                <div className="relative">
                  <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input name="name" value={form.name} onChange={handleChange}
                    className="form-input pl-8 text-sm" placeholder="Your full name" required />
                </div>
              </div>
              <div>
                <label className="form-label">Employee ID</label>
                <div className="relative">
                  <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input name="employeeId" value={form.employeeId} onChange={handleChange}
                    className="form-input pl-8 text-sm" placeholder="TS-EMP-XXX" />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="form-label">Email Address *</label>
              <div className="relative">
                <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  className="form-input pl-8 text-sm" placeholder="your.email@tatasteel.com" required />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="form-label">Password *</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} className="form-input pl-8 pr-10 text-sm"
                  placeholder="At least 6 characters" required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Role + Department */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Role *</label>
                <div className="relative">
                  <Shield size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none z-10" />
                  <select name="role" value={form.role} onChange={handleChange}
                    className="form-input pl-8 text-sm">
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Department *</label>
                <div className="relative">
                  <Briefcase size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none z-10" />
                  <select name="department" value={form.department} onChange={handleChange}
                    className="form-input pl-8 text-sm" required>
                    <option value="">Select dept...</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn btn-primary w-full mt-1"
              style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 font-semibold hover:text-blue-300 transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>

        <p className="text-center text-[10px] text-slate-700 mt-4">
          © 2024 Tata Steel Limited · EHS Division · Jamshedpur Works
        </p>
      </div>
    </div>
  );
}
