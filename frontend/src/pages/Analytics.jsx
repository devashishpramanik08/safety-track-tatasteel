/**
 * Analytics — Enterprise Dark Industrial Analytics Page using Recharts
 * Displays key safety KPIs, department breakdown, severity distributions, monthly trends, and leaderboards.
 * Preserves all backend API aggregation queries without breaking endpoints.
 */
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import EmergencyButton from '../components/EmergencyButton';
import EmptyState from '../components/EmptyState';
import DepartmentLeaderboard from '../components/DepartmentLeaderboard';
import ZeroHarmDashboard from '../components/ZeroHarmDashboard';
import { SkeletonChart, SkeletonCard } from '../components/SkeletonLoader';
import api from '../api/axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, BarChart2, ShieldCheck, AlertOctagon, Award, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SEVERITY_COLORS = {
  Low: '#22C55E',
  Medium: '#F59E0B',
  High: '#F97316',
  Critical: '#EF4444',
};

const STATUS_COLORS = {
  Open: '#EF4444',
  'In Progress': '#F59E0B',
  Resolved: '#22C55E',
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/incidents/analytics/summary')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex bg-[#0B1120] min-h-screen">
        <Sidebar />
        <div className="main-with-sidebar flex-1 p-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <SkeletonChart />
            <SkeletonChart />
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Process data for charts
  const deptData = data.byDepartment.map(d => ({ name: d._id, count: d.count }));
  
  const sevMap = Object.fromEntries(data.bySeverity.map(s => [s._id, s.count]));
  const severityData = [
    { name: 'Critical', value: sevMap['Critical'] || 0, color: SEVERITY_COLORS.Critical },
    { name: 'High', value: sevMap['High'] || 0, color: SEVERITY_COLORS.High },
    { name: 'Medium', value: sevMap['Medium'] || 0, color: SEVERITY_COLORS.Medium },
    { name: 'Low', value: sevMap['Low'] || 0, color: SEVERITY_COLORS.Low },
  ].filter(item => item.value > 0);

  const statusMap = Object.fromEntries(data.byStatus.map(s => [s._id, s.count]));
  const statusData = [
    { name: 'Open', value: statusMap['Open'] || 0, color: STATUS_COLORS.Open },
    { name: 'In Progress', value: statusMap['In Progress'] || 0, color: STATUS_COLORS['In Progress'] },
    { name: 'Resolved', value: statusMap['Resolved'] || 0, color: STATUS_COLORS.Resolved },
  ].filter(item => item.value > 0);

  // Monthly trend (last 6 months)
  const now = new Date();
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { year: d.getFullYear(), month: d.getMonth() + 1, label: MONTH_NAMES[d.getMonth()] };
  });
  const trendMap = Object.fromEntries(
    data.monthlyTrend.map((t) => [`${t._id.year}-${t._id.month}`, t.count])
  );
  const trendData = last6Months.map((m) => ({
    name: `${m.label} ${m.year}`,
    incidents: trendMap[`${m.year}-${m.month}`] || 0,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1E2D44] border border-white/10 p-3 rounded-lg shadow-xl text-xs">
          <p className="font-bold text-white mb-1">{label || payload[0].name}</p>
          <p className="text-blue-400 font-mono">
            {payload[0].name}: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex bg-[#0B1120] min-h-screen text-slate-100">
      <Sidebar />
      
      <div className="main-with-sidebar flex-1 flex flex-col min-w-0">
        {/* Page Header */}
        <div className="page-header sticky top-0 z-20 bg-[#161E2E]/90 backdrop-blur border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white font-rajdhani tracking-wide">SAFETY ANALYTICS & INSIGHTS</h1>
            <p className="text-xs text-slate-400 mt-0.5">Tata Steel Jamshedpur EHS Intelligence Center</p>
          </div>
          <span className="badge badge-iso">ISO 45001 COMPLIANT</span>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Incidents" value={data.summary.totalIncidents} icon={BarChart2} color="blue" delay={0.05} />
            <StatCard label="Open Cases" value={data.summary.openIncidents} icon={AlertOctagon} color="red" delay={0.1} />
            <StatCard label="Resolved" value={data.summary.resolvedIncidents} icon={ShieldCheck} color="green" delay={0.15} />
            <StatCard label="Critical Risk" value={data.summary.criticalIncidents} icon={AlertOctagon} color="orange" delay={0.2} />
          </div>

          {/* Row 1: Department Bar Chart & Monthly Trend Line Chart */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-5 bg-[#161E2E] border border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <BarChart2 size={18} className="text-blue-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Incidents by Department</h2>
              </div>
              <div className="h-64">
                {deptData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={10} interval={0} angle={-25} textAnchor="end" />
                      <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" name="Incidents" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState type="analytics" />}
              </div>
            </div>

            <div className="card p-5 bg-[#161E2E] border border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={18} className="text-blue-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">6-Month Incident Trend</h2>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="incidents" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#3B82F6', r: 5 }} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Severity Donut & Status Pie */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="card p-5 bg-[#161E2E] border border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <PieIcon size={18} className="text-blue-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Severity Distribution</h2>
              </div>
              <div className="h-60">
                {severityData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={severityData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4}>
                        {severityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11, color: '#CBD5E1' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyState type="analytics" />}
              </div>
            </div>

            <div className="card p-5 bg-[#161E2E] border border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <Activity size={18} className="text-blue-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Status Distribution</h2>
              </div>
              <div className="h-60">
                {statusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={4}>
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11, color: '#CBD5E1' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyState type="analytics" />}
              </div>
            </div>
          </div>

          {/* Feature 8 & 9: Zero Harm Dashboard + IFR & LTIFR Cards */}
          <ZeroHarmDashboard
            zeroHarm={data.zeroHarm}
            lostTimeInjuries={data.lostTimeInjuries}
            totalIncidents={data.summary?.totalIncidents || 0}
          />

          {/* Feature 7: Department Safety Leaderboard */}
          <DepartmentLeaderboard deptLeaderboard={data.deptLeaderboard} />
        </div>
      </div>
      <EmergencyButton />
    </div>
  );
}
