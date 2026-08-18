/**
 * EmployeeDashboard — Enterprise employee command center
 * Dark industrial theme with hero section, safety gauge, stat cards, and incident list
 * All existing API calls and auth logic preserved
 */
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import SafetyGauge from '../components/SafetyGauge';
import { LiveClock } from '../components/LiveClock';
import WeatherWidget from '../components/WeatherWidget';
import EmergencyButton from '../components/EmergencyButton';
import EmptyState from '../components/EmptyState';
import { SkeletonCard, SkeletonTable } from '../components/SkeletonLoader';
import api from '../api/axios';
import {
  FilePlus, FileText, Clock, CheckCircle2, AlertCircle,
  ChevronRight, Activity, MapPin, Building2, Calendar,
  AlertTriangle, Shield,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const SAFETY_QUOTES = [
  '"Safety is not a gadget but a state of mind." — Eleanor Everet',
  '"The safety of the people shall be the highest law." — Marcus Tullius Cicero',
  '"An ounce of prevention is worth a pound of cure." — Benjamin Franklin',
  '"Safety doesn\'t happen by accident." — Unknown',
  '"Working safely may get old, but so do those who practice it." — Unknown',
];

const SEVERITY_STRIPE = {
  Critical: '#DC2626',
  High:     '#F97316',
  Medium:   '#F59E0B',
  Low:      '#16A34A',
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function isEscalated(incident) {
  if (incident.severity !== 'Critical' || incident.status === 'Resolved') return false;
  const ageHours = (Date.now() - new Date(incident.createdAt)) / 3600000;
  return ageHours > 24;
}

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const quote = SAFETY_QUOTES[new Date().getDay() % SAFETY_QUOTES.length];

  const fetchAll = useCallback(async () => {
    try {
      const { data } = await api.get('/incidents/my');
      setIncidents(data.incidents || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = filter ? incidents.filter((i) => i.status === filter) : incidents;

  const stats = {
    total:      incidents.length,
    open:       incidents.filter((i) => i.status === 'Open').length,
    inProgress: incidents.filter((i) => i.status === 'In Progress').length,
    resolved:   incidents.filter((i) => i.status === 'Resolved').length,
  };

  return (
    <div className="min-h-screen" style={{ background: '#0B1120' }}>
      <Navbar />

      {/* ── HERO SECTION ─────────────────────────────────────────────────────── */}
      <div style={{ background: 'linear-gradient(180deg, #0D1526 0%, #0B1120 100%)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        {/* Hazard stripe */}
        <div className="hazard-stripe" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          <div className="grid lg:grid-cols-3 gap-6 items-start">

            {/* LEFT: Greeting + CTA */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Online indicator */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
                    Plant Operational · Shift Active
                  </span>
                </div>

                <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.02em' }}>
                  {getGreeting()}, {user?.name?.split(' ')[0]}
                </h1>
                <p className="text-slate-500 text-sm mb-4">
                  <span className="font-mono text-slate-400">{user?.department}</span>
                  <span className="text-slate-700 mx-2">·</span>
                  <span className="font-mono text-slate-400">ID: {user?.employeeId || 'N/A'}</span>
                  <span className="text-slate-700 mx-2">·</span>
                  <span style={{ color: '#F59E0B' }} className="font-semibold text-xs uppercase tracking-wider">
                    {new Date().getHours() < 14 ? 'Morning Shift A' : new Date().getHours() < 22 ? 'Evening Shift B' : 'Night Shift C'}
                  </span>
                </p>

                {/* Safety quote */}
                <div
                  className="rounded-lg px-4 py-2.5 mb-5 text-xs italic text-slate-400 border-l-2"
                  style={{ background: 'rgba(37,99,235,0.06)', borderColor: '#2563EB' }}
                >
                  {quote}
                </div>

                {/* CTA Button */}
                <Link
                  to="/report"
                  className="inline-flex items-center gap-3 text-white font-bold rounded-xl px-6 py-3.5 transition-all hover:scale-105"
                  style={{
                    background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
                    boxShadow: '0 4px 20px rgba(220,38,38,0.45)',
                    fontSize: '0.95rem',
                  }}
                >
                  <AlertTriangle size={18} />
                  Report Safety Incident
                </Link>
              </motion.div>
            </div>

            {/* RIGHT: Gauge + Clock + Weather */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col gap-4"
            >
              {/* Safety gauge */}
              <div
                className="card p-5 flex flex-col items-center"
                style={{ background: 'rgba(22,30,46,0.8)' }}
              >
                <SafetyGauge stats={analytics} size={130} />
              </div>

              {/* Clock + weather row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="card p-3 flex items-center justify-center">
                  <LiveClock />
                </div>
                <WeatherWidget compact />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── STAT CARDS ───────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <StatCard icon={FileText}    label="Total Reports"  value={stats.total}      color="blue"  delay={0.05} />
            <StatCard icon={AlertCircle} label="Open"           value={stats.open}       color="red"   delay={0.1}  />
            <StatCard icon={Clock}       label="In Progress"    value={stats.inProgress} color="amber" delay={0.15} />
            <StatCard icon={CheckCircle2} label="Resolved"      value={stats.resolved}   color="green" delay={0.2}  />
          </div>
        )}

        {/* ── INCIDENT LIST ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="card overflow-hidden"
        >
          {/* Table header */}
          <div
            className="px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap"
            style={{ background: 'rgba(13,21,38,0.8)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2">
              <Activity size={15} className="text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">My Incident Reports</h2>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(37,99,235,0.2)', color: '#93C5FD' }}
              >
                {incidents.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="form-input text-sm py-1.5 px-3"
                style={{ width: 'auto', minWidth: 120 }}
              >
                <option value="">All Status</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <Link to="/report" className="btn btn-primary btn-sm">
                <FilePlus size={14} />
                New Report
              </Link>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <SkeletonTable rows={5} />
          ) : filtered.length === 0 ? (
            <EmptyState
              type="incidents"
              action={
                <Link to="/report" className="btn btn-primary">
                  <FilePlus size={16} />
                  Report First Incident
                </Link>
              }
            />
          ) : (
            <div>
              {filtered.map((incident, idx) => {
                const escalated = isEscalated(incident);
                return (
                  <motion.div
                    key={incident._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.04 * idx }}
                  >
                    <Link
                      to={`/incidents/${incident._id}`}
                      className="flex items-stretch group transition-colors hover:bg-white/[0.02]"
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        ...(escalated ? { boxShadow: 'inset 2px 0 0 #DC2626' } : {}),
                      }}
                    >
                      {/* Severity stripe */}
                      <div
                        className="w-1 shrink-0"
                        style={{ background: SEVERITY_STRIPE[incident.severity] || '#334155' }}
                      />

                      <div className="flex-1 min-w-0 px-5 py-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h3 className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors truncate">
                                {incident.title}
                              </h3>
                              <SeverityBadge severity={incident.severity} />
                              {incident.ppeCompliance && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                  style={{
                                    background: 'rgba(37,99,235,0.12)',
                                    color: '#93C5FD',
                                    border: '1px solid rgba(37,99,235,0.25)',
                                  }}
                                  title="Personal Protective Equipment Worn"
                                >
                                  {Object.values(incident.ppeCompliance).filter(Boolean).length}/5 PPE worn
                                </span>
                              )}
                              {escalated && <span className="badge badge-escalated">ESCALATED</span>}
                            </div>
                            <p className="text-xs text-slate-500 mb-2 line-clamp-1">{incident.description}</p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-600 flex-wrap font-mono">
                              <span className="flex items-center gap-1">
                                <MapPin size={10} /> {incident.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Building2 size={10} /> {incident.department}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={10} />
                                {formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {incident.status === 'Open' && (
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                              </span>
                            )}
                            <StatusBadge status={incident.status} />
                            <ChevronRight size={15} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ISO 45001 Footer note */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-700">
          <Shield size={12} />
          <span>Compliant with ISO 45001:2018 Occupational Health & Safety Management System</span>
        </div>
      </div>

      <EmergencyButton />
    </div>
  );
}
