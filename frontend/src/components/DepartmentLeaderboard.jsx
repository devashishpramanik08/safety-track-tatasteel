/**
 * DepartmentLeaderboard — Feature 7: Department Safety Leaderboard
 * Ranks departments by composite safety score:
 *   Score = (resolvedPct × 0.5) + (speedScore × 0.3) + (openPenalty × 0.2)
 * where speedScore = normalized inverse of avgResolutionHours
 * and openPenalty = normalized inverse of open incident count.
 * Shows 🥇🥈🥉 for top 3, ranked list for the rest.
 */
import { motion } from 'framer-motion';
import { Award, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const MEDALS = ['🥇', '🥈', '🥉'];
const MEDAL_COLORS = ['#F6C343', '#CBD5E1', '#CD7F32'];
const MEDAL_BG = ['rgba(246,195,67,0.12)', 'rgba(203,213,225,0.08)', 'rgba(205,127,50,0.10)'];

function computeScore(dept) {
  // Resolved percentage (0–1), weight 0.5
  const resolvedPct = dept.total > 0 ? dept.resolved / dept.total : 0;

  // Speed score: lower avgResolutionHours = better (capped at 168h = 1 week)
  // If no resolved incidents, assume neutral 72h
  const avgH = dept.avgResolutionHours ?? 72;
  const speedScore = Math.max(0, 1 - avgH / 168);

  // Open penalty: more open = worse. Normalise by total (lower open/total ratio = better)
  const openRatio = dept.total > 0 ? dept.open / dept.total : 0;
  const openScore = 1 - openRatio;

  return (resolvedPct * 0.5) + (speedScore * 0.3) + (openScore * 0.2);
}

export default function DepartmentLeaderboard({ deptLeaderboard = [] }) {
  const { t } = useTranslation();

  if (!deptLeaderboard || deptLeaderboard.length === 0) {
    return (
      <div className="card p-6 bg-[#161E2E] border border-white/10 flex items-center justify-center h-40">
        <p className="text-sm text-slate-500">{t('common.noData')}</p>
      </div>
    );
  }

  // Compute scores and sort descending
  const ranked = deptLeaderboard
    .map((d) => ({ ...d, score: computeScore(d) }))
    .sort((a, b) => b.score - a.score);

  const topThree = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <div className="card overflow-hidden bg-[#161E2E] border border-white/10">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center gap-2">
        <Award size={18} className="text-blue-400" />
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          {t('analytics.leaderboard')}
        </h2>
      </div>

      <div className="p-5 space-y-4">
        {/* Top 3 Podium */}
        <div className="grid grid-cols-3 gap-3">
          {topThree.map((dept, i) => (
            <motion.div
              key={dept._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl p-4 text-center"
              style={{ background: MEDAL_BG[i], border: `1px solid ${MEDAL_COLORS[i]}30` }}
            >
              <div className="text-2xl mb-1">{MEDALS[i]}</div>
              <p className="text-xs font-bold text-white leading-tight">{dept._id}</p>
              <p className="text-[10px] mt-1" style={{ color: MEDAL_COLORS[i] }}>
                Score: {(dept.score * 100).toFixed(0)}
              </p>
              <div className="mt-2 text-[10px] text-slate-400 space-y-0.5">
                <div>{dept.resolved}/{dept.total} resolved</div>
                {dept.avgResolutionHours != null && (
                  <div>~{dept.avgResolutionHours.toFixed(0)}h avg</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Rest of the list */}
        {rest.length > 0 && (
          <div className="space-y-1.5">
            {rest.map((dept, i) => {
              const rank = i + 4;
              const resolvedPct = dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0;
              return (
                <div key={dept._id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: 'rgba(13,21,38,0.6)' }}>
                  <span className="text-[11px] font-bold text-slate-500 w-5 text-center">#{rank}</span>
                  <span className="flex-1 text-xs font-semibold text-slate-200 truncate">{dept._id}</span>
                  <div className="flex items-center gap-1 text-[10px]">
                    {dept.open > 0
                      ? <TrendingDown size={10} className="text-red-400" />
                      : <TrendingUp size={10} className="text-green-400" />
                    }
                    <span className="text-slate-400">{resolvedPct}% resolved</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-blue-400">
                    {(dept.score * 100).toFixed(0)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="pt-2 border-t border-white/5 text-[10px] text-slate-600 leading-relaxed">
          Score = Resolved % (50%) + Speed (30%) + Low Open Rate (20%)
        </div>
      </div>
    </div>
  );
}
