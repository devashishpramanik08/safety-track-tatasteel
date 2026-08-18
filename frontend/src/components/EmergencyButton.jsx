/**
 * EmergencyButton — floating emergency button with modal panel
 * Shows emergency contacts and SOPs
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X, AlertTriangle, Shield, Flame, Ambulance, HeartPulse, BookOpen } from 'lucide-react';

const CONTACTS = [
  { icon: Shield,    label: 'Safety Officer',  number: '+91-657-6640600', color: '#2563EB' },
  { icon: HeartPulse, label: 'Medical Center',  number: '108 (Emergency)', color: '#16A34A' },
  { icon: Flame,     label: 'Fire Control',    number: '101 (Fire Dept)', color: '#DC2626' },
  { icon: Ambulance, label: 'Ambulance',       number: '102 (Rapid)',     color: '#F59E0B' },
];

const SOPS = [
  'Evacuate the immediate area. Do NOT re-enter.',
  'Call the relevant emergency contact immediately.',
  'Provide first aid ONLY if trained to do so.',
  'Activate the nearest fire alarm if applicable.',
  'Report to designated assembly point: Gate 3.',
];

export default function EmergencyButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <button
        className="emergency-btn"
        onClick={() => setOpen(true)}
        aria-label="Emergency Contacts"
        title="Emergency Panel"
      >
        <AlertTriangle size={22} />
      </button>

      {/* Emergency Panel Modal */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-4 bottom-20 z-[70] w-80"
              style={{
                background: '#0A1020',
                border: '1px solid rgba(220,38,38,0.4)',
                borderRadius: 16,
                boxShadow: '0 8px 40px rgba(220,38,38,0.3)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-red-900/40">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm font-bold text-red-400 uppercase tracking-wider">Emergency Panel</span>
                </div>
                <button onClick={() => setOpen(false)} className="btn-icon">
                  <X size={14} />
                </button>
              </div>

              {/* Contacts */}
              <div className="p-3 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 mb-1">Emergency Contacts</p>
                {CONTACTS.map(({ icon: Icon, label, number, color }) => (
                  <a
                    key={label}
                    href={`tel:${number.replace(/[^+\d]/g, '')}`}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${color}22`, border: `1px solid ${color}44` }}
                    >
                      <Icon size={14} style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white">{label}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{number}</p>
                    </div>
                    <Phone size={12} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                  </a>
                ))}
              </div>

              {/* SOPs */}
              <div className="border-t border-white/5 p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <BookOpen size={12} className="text-amber-400" />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Emergency SOP</p>
                </div>
                <ol className="space-y-1">
                  {SOPS.map((sop, i) => (
                    <li key={i} className="flex gap-2 text-[11px] text-slate-400 leading-relaxed">
                      <span className="font-bold text-amber-500 shrink-0">{i + 1}.</span>
                      {sop}
                    </li>
                  ))}
                </ol>
              </div>

              {/* ISO note */}
              <div className="px-3 pb-3">
                <div className="text-[10px] text-center text-slate-600 border-t border-white/5 pt-2">
                  ISO 45001:2018 Occupational Health & Safety
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
