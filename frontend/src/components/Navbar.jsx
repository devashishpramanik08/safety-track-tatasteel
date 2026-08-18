import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { LiveClock, getShift } from './LiveClock';
import api from '../api/axios';
import {
  ShieldAlert, LogOut, FilePlus, Bell, User,
  ChevronDown, AlertTriangle, CheckCircle2, X,
  Cpu, Globe, Shield, Calendar, FileCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [criticalCount, setCriticalCount] = useState(0);

  // Language toggle (EN | हिं) — persisted in localStorage (Feature 10)
  const currentLang = i18n.language || 'en';

  const toggleLanguage = () => {
    const nextLang = currentLang === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('preferredLanguage', nextLang);
    toast.success(nextLang === 'hi' ? 'भाषा बदलकर हिंदी कर दी गई है' : 'Language switched to English');
  };

  // Fetch critical open count for notification badge (admin only)
  useEffect(() => {
    if (user?.role !== 'admin') return;
    const fetch = async () => {
      try {
        const { data } = await api.get('/incidents/analytics/summary');
        setCriticalCount(data.summary?.criticalIncidents || 0);
      } catch { /* silent */ }
    };
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out safely. Stay safe!');
    navigate('/login');
  };

  const shift = getShift(new Date().getHours());

  return (
    <header className="navbar" style={{ background: '#0A1020', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Hazard stripe top */}
      <div className="hazard-stripe" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Brand */}
        <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-3 no-underline shrink-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', boxShadow: '0 0 16px rgba(37,99,235,0.4)' }}
          >
            <ShieldAlert size={16} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-white text-sm" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
                SAFETYTRACK
              </span>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">· Tata Steel</span>
            </div>
          </div>
        </Link>

        {/* Center: Quick navigation links */}
        <div className="hidden md:flex items-center gap-1">
          <Link to="/permits" className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5">
            <FileCheck size={14} className="text-amber-400" />
            <span>{t('nav.permits')}</span>
          </Link>
          <Link to="/calendar" className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5">
            <Calendar size={14} className="text-blue-400" />
            <span>{t('nav.calendar')}</span>
          </Link>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Feature 10: Multi-language Toggle (EN | हिं) */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all"
            style={{
              background: 'rgba(37,99,235,0.12)',
              color: '#93C5FD',
              border: '1px solid rgba(37,99,235,0.3)',
            }}
            title="Switch Language (English / हिंदी)"
          >
            <Globe size={13} className="text-blue-400" />
            <span className="font-mono">{currentLang === 'en' ? 'EN' : 'हिं'}</span>
          </button>

          {/* Live clock */}
          <div className="hidden lg:block mr-1">
            <LiveClock compact />
          </div>

          {/* Report button */}
          <Link to="/report" className="btn btn-primary btn-sm hidden sm:inline-flex">
            <FilePlus size={14} />
            <span>{t('nav.report')}</span>
          </Link>


          {/* Notification bell */}
          <div className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
              className="btn-icon relative"
              aria-label="Notifications"
            >
              <Bell size={16} />
              {criticalCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
                  style={{ background: '#DC2626' }}
                >
                  {criticalCount > 9 ? '9+' : criticalCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-72 rounded-xl overflow-hidden z-50"
                  style={{ background: '#0D1526', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
                >
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications</span>
                    <button onClick={() => setNotifOpen(false)} className="text-slate-500 hover:text-white">
                      <X size={13} />
                    </button>
                  </div>
                  {criticalCount > 0 ? (
                    <div className="p-3 space-y-2">
                      <div className="flex items-start gap-2.5 p-2.5 rounded-lg" style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)' }}>
                        <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-red-300">{criticalCount} Critical Incident{criticalCount > 1 ? 's' : ''}</p>
                          <p className="text-[11px] text-slate-500">Require immediate attention</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-600 text-center">Check Admin Dashboard for details</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-6">
                      <CheckCircle2 size={24} className="text-green-500 mb-2" />
                      <p className="text-xs text-slate-400">All clear — no critical alerts</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)' }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">{user?.name?.split(' ')[0]}</p>
                <p className="text-[10px] text-slate-500 leading-tight">{user?.employeeId || 'Employee'}</p>
              </div>
              <ChevronDown size={12} className="text-slate-500 hidden md:block" />
            </button>

            <AnimatePresence>
              {userOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-60 rounded-xl overflow-hidden z-50"
                  style={{ background: '#0D1526', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
                >
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-white/5">
                    <p className="text-sm font-bold text-white">{user?.name}</p>
                    <p className="text-[11px] text-slate-500">{user?.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="badge badge-iso text-[9px]">{user?.role?.toUpperCase()}</span>
                      <span className="text-[10px] text-slate-600">{user?.department}</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="px-4 py-2.5 space-y-1.5 border-b border-white/5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Employee ID</span>
                      <span className="font-mono text-slate-300">{user?.employeeId || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Current Shift</span>
                      <span className="text-amber-400 font-semibold">{shift.label}</span>
                    </div>
                  </div>

                  {/* Logout */}
                  <div className="p-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Click outside to close */}
      {(notifOpen || userOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setNotifOpen(false); setUserOpen(false); }} />
      )}
    </header>
  );
}
