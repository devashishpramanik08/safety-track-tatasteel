/**
 * EmptyState — beautiful empty state with industrial SVG illustration
 */
import { motion } from 'framer-motion';
import { ClipboardX, SearchX, BarChart3 } from 'lucide-react';

const VARIANTS = {
  incidents: {
    Icon: ClipboardX,
    title: 'No Incidents Reported',
    subtitle: 'Your plant is running safely. All clear.',
    accent: '#2563EB',
  },
  search: {
    Icon: SearchX,
    title: 'No Results Found',
    subtitle: 'Try adjusting your search or filter criteria.',
    accent: '#F59E0B',
  },
  analytics: {
    Icon: BarChart3,
    title: 'No Analytics Data',
    subtitle: 'Data will appear here once incidents are reported.',
    accent: '#16A34A',
  },
};

export default function EmptyState({ type = 'incidents', action = null }) {
  const { Icon, title, subtitle, accent } = VARIANTS[type] || VARIANTS.incidents;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 px-8 text-center"
    >
      {/* Industrial SVG backdrop */}
      <div className="relative mb-6">
        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center"
          style={{
            background: `rgba(${accent === '#2563EB' ? '37,99,235' : accent === '#F59E0B' ? '245,158,11' : '22,163,74'},0.12)`,
            border: `1px solid ${accent}33`,
            boxShadow: `0 0 30px ${accent}22`,
          }}
        >
          <Icon size={40} style={{ color: accent }} strokeWidth={1.5} />
        </div>
        {/* Decorative rings */}
        <div
          className="absolute inset-0 rounded-2xl animate-ping"
          style={{ border: `1px solid ${accent}20`, animationDuration: '3s' }}
        />
      </div>

      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-500 text-sm max-w-xs">{subtitle}</p>

      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}

      {/* Decorative grid lines */}
      <div className="mt-8 flex items-center gap-1.5 opacity-20">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="w-0.5 rounded-full"
            style={{
              height: `${Math.abs(Math.sin(i * 0.8)) * 20 + 8}px`,
              background: accent,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
