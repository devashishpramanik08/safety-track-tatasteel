/**
 * Login — Enterprise Tata Steel Industrial Safety Management Platform
 * Official Design Language: Dark Navy (#091322), Primary Blue (#005BAC), Steel Gray (#5F6B7A)
 * Preserves all authentication logic and backend API endpoints 100%
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import {
  ShieldAlert, Eye, EyeOff, AlertCircle,
  Lock, Mail, Shield, Activity, CheckCircle2,
  PhoneCall, Award, HeartHandshake, Compass, Users,
  CheckSquare, Square, Cpu, Wifi, ExternalLink, Flame
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotModal, setForgotModal] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.user, data.token);
      toast.success(`Authenticated: Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftLogin = () => {
    toast.loading('Redirecting to Tata Group Azure AD Single Sign-On...', { duration: 2500 });
    setTimeout(() => {
      // Auto fill admin demo for seamless Single Sign On demo
      setForm({ email: 'admin@tatasteel.com', password: 'admin123' });
      toast.success('Microsoft Azure AD Token Verified (Demo Mode)');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#091322] flex flex-col lg:flex-row text-slate-100 font-sans relative overflow-x-hidden selection:bg-[#005BAC] selection:text-white">
      
      {/* ── LEFT PANEL: Industrial Hero & Blueprint Graphics ────────────────────── */}
      <div className="w-full lg:w-[52%] relative min-h-[480px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-hidden border-b lg:border-b-0 lg:border-r border-[#5F6B7A]/20">
        
        {/* Background Image Layer with Heavy Dark Gradient Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-10000 ease-out"
          style={{ backgroundImage: `url('/tata_steel_plant_hero.png')` }}
        />
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(9,19,34,0.95) 0%, rgba(10,46,92,0.85) 50%, rgba(9,19,34,0.96) 100%)',
          }}
        />

        {/* Blueprint Grid Lines Pattern Overlay */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, #5F6B7A 1px, transparent 1px),
              linear-gradient(to bottom, #5F6B7A 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Moving Light Particles Effect */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-[20%] left-[15%] w-72 h-72 rounded-full bg-[#005BAC]/20 blur-3xl animate-pulse" />
          <div className="absolute bottom-[30%] right-[10%] w-96 h-96 rounded-full bg-[#FF9800]/10 blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
        </div>

        {/* Left Top: Official Tata Branding */}
        <div className="relative z-10">
          <div className="flex items-center gap-4">
            {/* Tata Emblem Box */}
            <div className="w-12 h-12 bg-[#005BAC] rounded-xl flex items-center justify-center shadow-lg shadow-[#005BAC]/40 border border-white/20">
              <svg viewBox="0 0 100 100" className="w-8 h-8 fill-white">
                <path d="M15 25 h70 v14 h-26 v46 h-18 v-46 h-26 z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-widest text-white font-rajdhani">TATA STEEL</span>
                <span className="text-[10px] bg-[#005BAC]/30 text-blue-300 px-2 py-0.5 rounded border border-[#005BAC]/50 font-mono">
                  EHS DIVISION
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Jamshedpur Works · Environmental Health & Safety</p>
            </div>
          </div>
        </div>

        {/* Left Center: Hero Typography & Statement */}
        <div className="relative z-10 my-10 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Live Indicator Chip */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00B56A]/10 border border-[#00B56A]/30 text-[#00B56A] text-xs font-semibold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-[#00B56A] animate-ping" />
              Zero Harm Vision 2030
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight font-rajdhani tracking-wide mb-4">
              Safety First. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-200 to-amber-400">
                Every Shift. Every Employee.
              </span>
            </h1>

            <p className="text-base text-slate-300 font-medium leading-relaxed mb-6">
              Building a safer tomorrow through digital incident reporting, predictive hazard mitigation, and real-time plant telemetry.
            </p>

            <blockquote className="border-l-4 border-[#005BAC] pl-4 py-1 text-sm text-slate-400 italic bg-[#0A2E5C]/30 rounded-r-lg">
              "The world of Tata Steel embraces continuous innovation, operational excellence and a culture of safety."
            </blockquote>
          </motion.div>

          {/* Plant Operational Stats Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
            <div className="bg-[#091322]/80 backdrop-blur border border-[#5F6B7A]/30 p-3 rounded-xl">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Jamshedpur Plant</p>
              <p className="text-sm font-bold text-emerald-400 font-mono flex items-center gap-1 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> 100% Operational
              </p>
            </div>
            <div className="bg-[#091322]/80 backdrop-blur border border-[#5F6B7A]/30 p-3 rounded-xl">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Shift Compliance</p>
              <p className="text-sm font-bold text-blue-400 font-mono mt-0.5">99.8% Certified</p>
            </div>
            <div className="bg-[#091322]/80 backdrop-blur border border-[#5F6B7A]/30 p-3 rounded-xl col-span-2 sm:col-span-1">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Standard</p>
              <p className="text-sm font-bold text-amber-400 font-mono mt-0.5">ISO 45001:2018</p>
            </div>
          </div>
        </div>

        {/* Left Bottom: Workforce Note */}
        <div className="relative z-10 flex items-center justify-between border-t border-[#5F6B7A]/20 pt-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-[#005BAC]" />
            <span>Empowering 32,000+ Steelworkers Worldwide</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">v4.8.2 Enterprise</span>
        </div>
      </div>

      {/* ── RIGHT PANEL: Glassmorphism Login Form & Telemetry Panel ──────────────── */}
      <div className="w-full lg:w-[48%] flex flex-col justify-between p-6 sm:p-10 lg:p-14 relative z-10 bg-[#091322]">
        
        {/* Blueprint pattern background on right side */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#005BAC 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="max-w-md mx-auto w-full space-y-6 relative z-10">

          {/* TOP STATUS BADGES */}
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00B56A]/15 border border-[#00B56A]/30 text-[#00B56A] text-[11px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#00B56A] animate-pulse" />
              SYSTEM ACTIVE
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A2E5C] border border-[#005BAC]/40 text-blue-300 text-[11px] font-semibold">
              ISO 45001:2018
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800/60 border border-slate-700 text-slate-300 text-[11px] font-semibold">
              EHS PLATFORM
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800/60 border border-slate-700 text-slate-400 text-[11px] font-mono">
              <Wifi size={10} className="text-emerald-400" /> Secure Network
            </span>
          </div>

          {/* MAIN GLASSMORPHISM CARD */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-[#091322]/80 backdrop-blur-xl border border-[#5F6B7A]/30 rounded-3xl shadow-2xl p-6 sm:p-8 relative overflow-hidden"
            style={{
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Subtle Metallic Shine Line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#005BAC] to-transparent" />

            {/* CARD HEADER */}
            <div className="text-center mb-6">
              {/* Blue Rounded Square Logo Box */}
              <div className="w-14 h-14 bg-[#005BAC] rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-[#005BAC]/30 border border-white/20 mb-3 group hover:scale-105 transition-transform">
                <ShieldAlert size={28} className="text-white" />
              </div>

              <h2 className="text-2xl font-extrabold text-white tracking-wider font-rajdhani">
                SAFETYTRACK
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Industrial Safety Management Platform
              </p>
              <div className="mt-1 text-[11px] text-[#005BAC] font-semibold tracking-wide uppercase">
                Powered by Tata Steel
              </div>
            </div>

            {/* ERROR ALERT */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2.5 rounded-xl px-4 py-3 mb-5 bg-[#D32F2F]/15 border border-[#D32F2F]/40 text-red-300 text-xs font-medium"
              >
                <AlertCircle size={16} className="text-[#D32F2F] shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* EMAIL */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Employee Email / User ID *
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-[#0A2E5C]/30 border border-[#5F6B7A]/40 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/30 transition-all font-mono"
                    placeholder="your.email@tatasteel.com"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full bg-[#0A2E5C]/30 border border-[#5F6B7A]/40 rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/30 transition-all font-mono"
                    placeholder="••••••••••••"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-1"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* OPTIONS ROW */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label 
                  onClick={() => setRememberMe(!rememberMe)}
                  className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {rememberMe ? (
                    <CheckSquare size={16} className="text-[#005BAC]" />
                  ) : (
                    <Square size={16} className="text-slate-500" />
                  )}
                  <span>Remember this device</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotModal(true)}
                  className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#005BAC] hover:bg-[#00488A] text-white font-bold rounded-xl py-3.5 px-4 text-sm transition-all shadow-lg shadow-[#005BAC]/30 hover:shadow-xl hover:shadow-[#005BAC]/50 flex items-center justify-center gap-2 group mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Authenticating Session...
                  </span>
                ) : (
                  <>
                    <Shield size={18} className="group-hover:scale-110 transition-transform" />
                    <span>Secure Sign In</span>
                  </>
                )}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#5F6B7A]/30" />
              </div>
              <span className="relative bg-[#091322] px-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                OR
              </span>
            </div>

            {/* MICROSOFT AZURE AD LOGIN */}
            <button
              type="button"
              onClick={handleMicrosoftLogin}
              className="w-full bg-[#0A2E5C]/50 hover:bg-[#0A2E5C] border border-[#5F6B7A]/40 text-slate-200 font-semibold rounded-xl py-3 px-4 text-xs transition-all flex items-center justify-center gap-3"
            >
              {/* Microsoft Azure 4 Colors Grid Logo */}
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 23 23">
                <path fill="#f35325" d="M1 1h10v10H1z"/>
                <path fill="#81bc06" d="M12 1h10v10H12z"/>
                <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                <path fill="#ffba08" d="M12 12h10v10H12z"/>
              </svg>
              <span>Sign in with Microsoft (Tata Azure AD)</span>
            </button>

            {/* REGISTRATION LINK */}
            <p className="text-center text-xs text-slate-400 mt-5">
              New employee at Tata Steel?{' '}
              <Link to="/signup" className="text-blue-400 font-bold hover:underline">
                Register EHS Account
              </Link>
            </p>

            {/* DEMO CREDENTIALS BOX */}
            <div className="mt-5 p-3.5 rounded-xl bg-[#0A2E5C]/30 border border-[#5F6B7A]/30 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-amber-400 uppercase tracking-wider text-[10px] flex items-center gap-1">
                  <Flame size={12} /> Fast Demo Sign-In
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Click to autofill</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <button 
                  type="button"
                  onClick={() => setForm({ email: 'admin@tatasteel.com', password: 'admin123' })}
                  className="w-full flex justify-between items-center p-1.5 rounded hover:bg-white/5 transition-colors text-left"
                >
                  <span className="font-bold text-blue-400">Admin Officer:</span>
                  <span className="font-mono text-slate-300">admin@tatasteel.com / admin123</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setForm({ email: 'amit.singh@tatasteel.com', password: 'employee123' })}
                  className="w-full flex justify-between items-center p-1.5 rounded hover:bg-white/5 transition-colors text-left"
                >
                  <span className="font-bold text-slate-400">Plant Employee:</span>
                  <span className="font-mono text-slate-400">amit.singh@tatasteel.com / employee123</span>
                </button>
              </div>
            </div>

            {/* TATA CORE VALUES FOOTER ON CARD */}
            <div className="mt-6 border-t border-[#5F6B7A]/30 pt-4">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 text-center mb-3">
                TATA FIVE CORE VALUES
              </p>
              <div className="grid grid-cols-5 gap-1 text-center">
                <div className="flex flex-col items-center">
                  <Shield size={14} className="text-[#005BAC] mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Integrity</span>
                </div>
                <div className="flex flex-col items-center">
                  <HeartHandshake size={14} className="text-[#00B56A] mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Responsibility</span>
                </div>
                <div className="flex flex-col items-center">
                  <Award size={14} className="text-[#FF9800] mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Excellence</span>
                </div>
                <div className="flex flex-col items-center">
                  <Compass size={14} className="text-[#F6C343] mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Pioneering</span>
                </div>
                <div className="flex flex-col items-center">
                  <Users size={14} className="text-blue-400 mb-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Unity</span>
                </div>
              </div>
            </div>

          </motion.div>

          {/* LIVE SAFETY DASHBOARD TELEMETRY PANEL */}
          <div className="bg-[#0A2E5C]/40 border border-[#5F6B7A]/30 rounded-2xl p-4 backdrop-blur">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-[#00B56A]" />
                <span className="text-xs font-bold text-white uppercase tracking-wider font-rajdhani">
                  Today's Safety Telemetry Overview
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Jamshedpur Works</span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-[#091322] p-2 rounded-lg border border-[#5F6B7A]/20">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Active Staff</p>
                <p className="text-sm font-bold text-white font-mono mt-0.5">1,420</p>
              </div>
              <div className="bg-[#091322] p-2 rounded-lg border border-[#5F6B7A]/20">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Incidents</p>
                <p className="text-sm font-bold text-[#FF9800] font-mono mt-0.5">02</p>
              </div>
              <div className="bg-[#091322] p-2 rounded-lg border border-[#5F6B7A]/20">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Open Cases</p>
                <p className="text-sm font-bold text-[#D32F2F] font-mono mt-0.5">01</p>
              </div>
              <div className="bg-[#091322] p-2 rounded-lg border border-[#5F6B7A]/20">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Resolved</p>
                <p className="text-sm font-bold text-[#00B56A] font-mono mt-0.5">05</p>
              </div>
            </div>
          </div>

          {/* PLANT STATUS & EMERGENCY HOTLINE BAR */}
          <div className="flex items-center justify-between p-3.5 bg-[#091322] rounded-xl border border-[#5F6B7A]/30 text-xs">
            <div className="flex items-center gap-3">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Plant Status</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#00B56A] animate-pulse" /> Operational
                </span>
              </div>
              <div className="h-6 w-[1px] bg-[#5F6B7A]/30" />
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Production</span>
                <span className="text-slate-200 font-semibold mt-0.5">Normal</span>
              </div>
            </div>

            <a 
              href="tel:18003456789" 
              className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-mono font-bold bg-[#D32F2F]/10 px-3 py-1.5 rounded-lg border border-[#D32F2F]/30 transition-colors"
            >
              <PhoneCall size={13} />
              <span>Ext 4444</span>
            </a>
          </div>

          {/* BOTTOM FOOTER */}
          <div className="text-center text-[11px] text-slate-500 pt-2 space-y-1">
            <p>© 2026 Tata Steel Limited · Environmental Health & Safety Division</p>
            <p className="text-[10px] text-slate-600">Jamshedpur Works, Jharkhand, India · ISO 45001:2018 Certified Facility</p>
          </div>

        </div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {forgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#091322] border border-[#5F6B7A]/40 rounded-2xl p-6 max-w-md w-full shadow-2xl relative"
            >
              <div className="flex items-center gap-2 text-blue-400 font-bold text-sm mb-2 font-rajdhani">
                <Shield size={18} /> Password Reset Protocol
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Corporate EHS Account Security</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                To reset password for your Tata Steel EHS account, contact the Jamshedpur IT Helpdesk or your department Safety Administrator.
              </p>
              <div className="bg-[#0A2E5C]/40 border border-[#5F6B7A]/30 p-3 rounded-xl text-xs font-mono text-slate-300 space-y-1 mb-5">
                <div>IT Helpdesk: Ext 3333 / +91-657-6643333</div>
                <div>EHS Portal Support: ehs.support@tatasteel.com</div>
              </div>
              <button
                onClick={() => setForgotModal(false)}
                className="w-full bg-[#005BAC] hover:bg-[#00488A] text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
              >
                Close Window
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
