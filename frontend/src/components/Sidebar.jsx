/**
 * Sidebar — enterprise admin navigation sidebar
 * Dark industrial theme with section groups and ISO 45001 branding
 */
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LiveClock } from './LiveClock';
import {
  LayoutDashboard, ClipboardList, BarChart3, LogOut,
  ShieldAlert, ChevronRight, Shield, Activity,
  Settings, AlertTriangle, FileCheck, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

const NAV_SECTIONS = [
  {
    label: 'Operations',
    items: [
      { to: '/admin',           label: 'Dashboard',       icon: LayoutDashboard, end: true },
      { to: '/admin/incidents', label: 'All Incidents',   icon: ClipboardList },
      { to: '/permits',         label: 'Work Permits',    icon: FileCheck },
      { to: '/calendar',        label: 'Safety Calendar', icon: Calendar },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { to: '/admin/analytics', label: 'Analytics',       icon: BarChart3 },
    ],
  },
];



export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out safely.');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Logo / Brand */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg, #1D4ED8, #2563EB)',
              boxShadow: '0 0 20px rgba(37,99,235,0.4)',
            }}
          >
            <ShieldAlert size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-white font-bold text-sm leading-tight tracking-wider"
              style={{ fontFamily: 'Rajdhani, sans-serif' }}
            >
              SAFETYTRACK
            </p>
            <p className="text-slate-500 text-[10px] leading-tight">Tata Steel Jamshedpur</p>
          </div>
        </div>

        {/* ISO badge */}
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
          style={{ background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)' }}
        >
          <Shield size={10} className="text-blue-400 shrink-0" />
          <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider">ISO 45001:2018 Certified</span>
        </div>
      </div>

      {/* Live status */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Activity size={10} className="text-green-400" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-green-400">Live</span>
          </div>
          <LiveClock compact />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto scroll-area">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-4">
            <p className="px-5 mb-1.5 text-[9px] font-bold text-slate-600 uppercase tracking-[0.12em]">
              {section.label}
            </p>
            {section.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={16} />
                <span className="flex-1">{label}</span>
                <ChevronRight size={12} className="opacity-30" />
              </NavLink>
            ))}
          </div>
        ))}

        {/* Quick stats */}
        <div className="mx-3 mt-2">
          <div
            className="rounded-xl p-3"
            style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.15)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={12} className="text-red-400" />
              <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Safety Reminder</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Every incident reported improves workplace safety. Report near misses too.
            </p>
          </div>
        </div>
      </nav>

      {/* User info + logout */}
      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 mb-2 px-1">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ background: 'linear-gradient(135deg, #1D4ED8, #7C3AED)' }}
          >
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate leading-tight">{user?.name}</p>
            <p className="text-slate-500 text-[10px] truncate">{user?.department}</p>
          </div>
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
            style={{ background: 'rgba(37,99,235,0.2)', color: '#93C5FD', border: '1px solid rgba(147,197,253,0.2)' }}
          >
            Admin
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-left hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
