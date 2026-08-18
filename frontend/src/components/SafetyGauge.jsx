/**
 * SafetyGauge — SVG circular safety score gauge
 * Calculates score from incident data and renders a premium circular dial
 */
import { motion } from 'framer-motion';

function calcSafetyScore(stats) {
  if (!stats || stats.totalIncidents === 0) return 100;
  const total = stats.totalIncidents || 1;
  const resolved = stats.resolvedIncidents || 0;
  const critical = stats.criticalIncidents || 0;
  const open = stats.openIncidents || 0;

  const resolvedPct = (resolved / total) * 50;     // max 50 pts
  const criticalPenalty = Math.min(critical * 8, 30); // max -30 pts
  const openPenalty = Math.min(open * 3, 20);          // max -20 pts
  const base = 100 - criticalPenalty - openPenalty + resolvedPct - 50;

  return Math.max(0, Math.min(100, Math.round(base)));
}

function getScoreLabel(score) {
  if (score >= 85) return { label: 'Excellent', color: '#16A34A', glow: 'rgba(22,163,74,0.35)' };
  if (score >= 65) return { label: 'Good',      color: '#22C55E', glow: 'rgba(34,197,94,0.3)' };
  if (score >= 45) return { label: 'Attention', color: '#F59E0B', glow: 'rgba(245,158,11,0.35)' };
  return             { label: 'Critical',    color: '#DC2626', glow: 'rgba(220,38,38,0.35)' };
}

export default function SafetyGauge({ stats, size = 140 }) {
  const score = calcSafetyScore(stats);
  const { label, color, glow } = getScoreLabel(score);

  const radius = (size / 2) - 12;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow backdrop */}
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-40"
          style={{ background: glow }}
        />
        <svg width={size} height={size} className="relative z-10 -rotate-90">
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10}
          />
          {/* Ticks */}
          {Array.from({ length: 20 }).map((_, i) => {
            const angle = (i / 20) * 360;
            const rad = (angle * Math.PI) / 180;
            const cx = size / 2;
            const cy = size / 2;
            const r1 = radius + 6;
            const r2 = radius + 11;
            return (
              <line
                key={i}
                x1={cx + r1 * Math.cos(rad)} y1={cy + r1 * Math.sin(rad)}
                x2={cx + r2 * Math.cos(rad)} y2={cy + r2 * Math.sin(rad)}
                stroke="rgba(255,255,255,0.08)" strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Progress arc */}
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={color} strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-2xl font-bold font-mono"
            style={{ color }}
          >
            {score}
          </motion.span>
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Score</span>
        </div>
      </div>

      <div className="text-center">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color }}
        >
          {label}
        </span>
        <p className="text-[10px] text-slate-600 mt-0.5">Safety Index</p>
      </div>
    </div>
  );
}

export { calcSafetyScore, getScoreLabel };
