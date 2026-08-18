/**
 * StatCard — animated industrial stat card with count-up and glow
 */
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const COLOR_MAP = {
  blue:   { border: '#2563EB', glow: 'rgba(37,99,235,0.25)',  icon: 'rgba(37,99,235,0.2)',  text: '#93C5FD' },
  red:    { border: '#DC2626', glow: 'rgba(220,38,38,0.25)',  icon: 'rgba(220,38,38,0.2)',  text: '#FCA5A5' },
  amber:  { border: '#F59E0B', glow: 'rgba(245,158,11,0.25)', icon: 'rgba(245,158,11,0.2)', text: '#FCD34D' },
  green:  { border: '#16A34A', glow: 'rgba(22,163,74,0.25)',  icon: 'rgba(22,163,74,0.2)',  text: '#4ADE80' },
  orange: { border: '#F97316', glow: 'rgba(249,115,22,0.25)', icon: 'rgba(249,115,22,0.2)', text: '#FB923C' },
};

export default function StatCard({
  label, value, icon: Icon, color = 'blue',
  trend = null, // { direction: 'up'|'down'|'flat', value: '12%' }
  delay = 0,
  subtitle = null,
}) {
  const c = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`stat-card ${color}`}
      style={{ '--accent': c.border }}
    >
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full blur-2xl"
        style={{ background: c.glow, opacity: 0.6 }}
      />

      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 relative z-10"
        style={{ background: c.icon, boxShadow: `0 0 16px ${c.glow}` }}
      >
        <Icon size={20} style={{ color: c.text }} />
      </div>

      <div className="relative z-10 flex-1 min-w-0">
        <p className="text-2xl font-bold text-white font-mono tabular-nums leading-none">
          {value ?? '—'}
        </p>
        <p className="text-[11px] font-semibold uppercase tracking-widest mt-1" style={{ color: c.text }}>
          {label}
        </p>
        {subtitle && (
          <p className="text-[10px] text-slate-500 mt-0.5">{subtitle}</p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-1">
            {trend.direction === 'up' && <TrendingUp size={10} className="text-red-400" />}
            {trend.direction === 'down' && <TrendingDown size={10} className="text-green-400" />}
            {trend.direction === 'flat' && <Minus size={10} className="text-slate-500" />}
            <span className="text-[10px] text-slate-500">{trend.value}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
