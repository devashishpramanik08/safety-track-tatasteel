/**
 * ZeroHarmDashboard — Feature 8 & 9: Zero Harm Progress + IFR/LTIFR Cards
 * Displays:
 *   - Days Since Last Critical incident (animated counter)
 *   - This month vs last month trend
 *   - % resolved within 48 hours
 *   - IFR and LTIFR stat cards with formula tooltip
 *
 * IFR  = (totalIncidents / totalManHours) × 1,000,000
 * LTIFR = (lostTimeInjuries / totalManHours) × 1,000,000
 *
 * NOTE: totalManHours defaults to 200,000/month as a reasonable demo value.
 * LTIFR uses proxied LTI count (High/Critical + type=Incident).
 * See backend getAnalytics comment for full caveat.
 */
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp, TrendingDown, Minus, ShieldCheck, Clock, AlertTriangle, Info,
  BarChart2, Activity
} from 'lucide-react';

// ── Demo setting: total man-hours per month ───────────────────────────────────
// In a real system this would be fetched from an admin settings endpoint.
const TOTAL_MAN_HOURS_PER_MONTH = 200000;

/** Animated count-up hook */
function useCountUp(target, duration = 1200, enabled = true) {
  const [value, setValue] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (!enabled || target == null) return;
    const start = Date.now();
    const from = 0;

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setValue(Math.round(from + (target - from) * ease));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration, enabled]);

  return value;
}

/** Tooltip wrapper */
function TooltipInfo({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-slate-500 hover:text-blue-400 transition-colors"
      >
        <Info size={13} />
      </button>
      {open && (
        <div className="absolute left-0 bottom-full mb-2 w-64 p-2.5 rounded-lg text-[11px] text-slate-300 z-50 leading-relaxed"
          style={{ background: '#0D1526', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
          {text}
        </div>
      )}
    </div>
  );
}

export default function ZeroHarmDashboard({ zeroHarm, lostTimeInjuries, totalIncidents }) {
  const { t } = useTranslation();
  const days = useCountUp(zeroHarm?.daysSinceLastCritical ?? 0);
  const resolvedPct = useCountUp(zeroHarm?.resolvedWithin48hPct ?? 0);

  const thisMonth = zeroHarm?.thisMonthCount ?? 0;
  const lastMonth = zeroHarm?.lastMonthCount ?? 0;
  const monthDiff = thisMonth - lastMonth;

  // IFR / LTIFR calculations
  // IFR = (Number of Incidents / Total Man-Hours) × 1,000,000
  const ifr = TOTAL_MAN_HOURS_PER_MONTH > 0
    ? ((totalIncidents / TOTAL_MAN_HOURS_PER_MONTH) * 1_000_000).toFixed(2)
    : '—';

  // LTIFR = (Lost Time Injuries / Total Man-Hours) × 1,000,000
  // See backend comment for LTI proxy definition.
  const ltifr = TOTAL_MAN_HOURS_PER_MONTH > 0
    ? (((lostTimeInjuries ?? 0) / TOTAL_MAN_HOURS_PER_MONTH) * 1_000_000).toFixed(2)
    : '—';

  return (
    <div className="space-y-5">
      {/* Section header */}
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} className="text-green-400" />
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          {t('analytics.zeroHarm')}
        </h2>
      </div>

      {/* Hero: Days Since Last Critical */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(22,163,74,0.15) 0%, rgba(13,21,38,0.8) 100%)',
          border: '1px solid rgba(22,163,74,0.3)',
        }}
      >
        {/* Ambient glow */}
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl"
          style={{ background: 'rgba(22,163,74,0.2)' }} />

        <div className="relative z-10 flex items-center gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-green-400 mb-1">
              {t('analytics.daysSinceCritical')}
            </p>
            <div className="flex items-end gap-2">
              <span className="text-6xl font-black text-white font-mono tabular-nums leading-none">
                {zeroHarm?.daysSinceLastCritical == null ? '∞' : days}
              </span>
              <span className="text-xl text-green-300 font-semibold mb-1">days</span>
            </div>
            {zeroHarm?.daysSinceLastCritical == null && (
              <p className="text-xs text-green-400 mt-1">No critical incidents on record 🎉</p>
            )}
          </div>
          <div className="ml-auto">
            <ShieldCheck size={64} className="text-green-500 opacity-20" />
          </div>
        </div>
      </motion.div>

      {/* Row: Month comparison + 48h resolution */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Month comparison */}
        <div className="card p-4 bg-[#161E2E] border border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={14} className="text-blue-400" />
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Monthly Trend</p>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <p className="text-[10px] text-slate-500">{t('analytics.thisMonth')}</p>
              <p className="text-3xl font-black text-white font-mono">{thisMonth}</p>
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              {monthDiff === 0 && <Minus size={16} className="text-slate-400" />}
              {monthDiff > 0 && <TrendingUp size={16} className="text-red-400" />}
              {monthDiff < 0 && <TrendingDown size={16} className="text-green-400" />}
              <span className={`text-xs font-bold ${monthDiff > 0 ? 'text-red-400' : monthDiff < 0 ? 'text-green-400' : 'text-slate-400'}`}>
                {monthDiff > 0 ? `+${monthDiff}` : monthDiff} vs last month ({lastMonth})
              </span>
            </div>
          </div>
        </div>

        {/* 48h resolution */}
        <div className="card p-4 bg-[#161E2E] border border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={14} className="text-blue-400" />
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {t('analytics.resolved48h')}
            </p>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-black text-white font-mono">{resolvedPct}</span>
            <span className="text-lg text-slate-300 mb-0.5">%</span>
          </div>
          <div className="mt-2 w-full h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.08)' }}>
            <motion.div
              animate={{ width: `${zeroHarm?.resolvedWithin48hPct ?? 0}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full"
              style={{ background: resolvedPct >= 70 ? '#4ADE80' : resolvedPct >= 40 ? '#F59E0B' : '#F87171' }}
            />
          </div>
        </div>
      </div>

      {/* IFR + LTIFR Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5 bg-[#161E2E] border border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <BarChart2 size={14} className="text-blue-400" />
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {t('analytics.ifr')}
            </p>
            <TooltipInfo text={`IFR (Incident Frequency Rate) = (Total Incidents ÷ ${TOTAL_MAN_HOURS_PER_MONTH.toLocaleString()} man-hours) × 1,000,000. Demo calculation — man-hours is a hardcoded default.`} />
          </div>
          <p className="text-4xl font-black text-white font-mono">{ifr}</p>
          <p className="text-[10px] text-slate-500 mt-1">per million man-hours</p>
          <p className="text-[9px] text-slate-600 mt-1.5 font-mono">
            ({totalIncidents} incidents ÷ {TOTAL_MAN_HOURS_PER_MONTH.toLocaleString()} hrs) × 10⁶
          </p>
        </div>

        <div className="card p-5 bg-[#161E2E] border border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-orange-400" />
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {t('analytics.ltifr')}
            </p>
            <TooltipInfo text={`LTIFR (Lost Time Injury Frequency Rate) = (Lost Time Injuries ÷ ${TOTAL_MAN_HOURS_PER_MONTH.toLocaleString()} man-hours) × 1,000,000. LTI is proxied as High/Critical severity incidents of type "Incident" — a demo approximation only.`} />
          </div>
          <p className="text-4xl font-black text-white font-mono">{ltifr}</p>
          <p className="text-[10px] text-slate-500 mt-1">per million man-hours</p>
          <p className="text-[9px] text-slate-600 mt-1.5 font-mono">
            ({lostTimeInjuries ?? 0} LTI proxies ÷ {TOTAL_MAN_HOURS_PER_MONTH.toLocaleString()} hrs) × 10⁶
          </p>
        </div>
      </div>
    </div>
  );
}
