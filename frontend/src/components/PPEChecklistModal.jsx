/**
 * PPEChecklistModal — Feature 2: PPE Compliance Checklist
 * Modal shown before the incident report form. Tracks which PPE items
 * were worn at the time of reporting. All checkboxes are optional
 * (per spec) but the result is stored on the Incident document.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Shield, HardHat, Footprints, Hand, Eye, Shirt, ArrowRight, CheckCircle2 } from 'lucide-react';

const PPE_ITEMS = [
  { key: 'helmet',  icon: HardHat,    labelKey: 'ppe.helmet',  color: '#F59E0B' },
  { key: 'shoes',   icon: Footprints, labelKey: 'ppe.shoes',   color: '#3B82F6' },
  { key: 'gloves',  icon: Hand,       labelKey: 'ppe.gloves',  color: '#10B981' },
  { key: 'goggles', icon: Eye,        labelKey: 'ppe.goggles', color: '#8B5CF6' },
  { key: 'jacket',  icon: Shirt,      labelKey: 'ppe.jacket',  color: '#F97316' },
];

export default function PPEChecklistModal({ onProceed }) {
  const { t } = useTranslation();
  const [ppe, setPpe] = useState({
    helmet: false, shoes: false, gloves: false, goggles: false, jacket: false,
  });

  const wornCount = Object.values(ppe).filter(Boolean).length;

  const toggle = (key) => setPpe((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-full max-w-lg rounded-2xl overflow-hidden"
          style={{ background: '#161E2E', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 24px 80px rgba(0,0,0,0.7)' }}
        >
          {/* Hazard stripe */}
          <div className="h-1.5" style={{
            backgroundImage: 'repeating-linear-gradient(135deg, #F6C343 0 10px, #091322 10px 20px)'
          }} />

          {/* Header */}
          <div className="px-6 pt-6 pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(37,99,235,0.2)', border: '1px solid rgba(37,99,235,0.3)' }}>
                <Shield size={20} className="text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
                  {t('ppe.title')}
                </h2>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider"
                  style={{ background: 'rgba(37,99,235,0.15)', color: '#93C5FD', border: '1px solid rgba(37,99,235,0.3)' }}>
                  ISO 45001 Pre-Report Check
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{t('ppe.subtitle')}</p>
          </div>

          {/* PPE Grid */}
          <div className="px-6 pb-2">
            <div className="grid grid-cols-1 gap-2">
              {PPE_ITEMS.map(({ key, icon: Icon, labelKey, color }) => {
                const checked = ppe[key];
                return (
                  <motion.button
                    key={key}
                    type="button"
                    onClick={() => toggle(key)}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-4 p-3.5 rounded-xl border transition-all text-left w-full"
                    style={{
                      background: checked ? `${color}18` : 'rgba(13,21,38,0.6)',
                      border: `1px solid ${checked ? color + '50' : 'rgba(255,255,255,0.08)'}`,
                    }}
                  >
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: checked ? `${color}30` : 'rgba(255,255,255,0.05)' }}>
                      <Icon size={18} style={{ color: checked ? color : '#64748B' }} />
                    </div>
                    <span className="flex-1 text-sm font-semibold" style={{ color: checked ? '#fff' : '#94A3B8' }}>
                      {t(labelKey)}
                    </span>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all`}
                      style={{
                        borderColor: checked ? color : 'rgba(255,255,255,0.2)',
                        background: checked ? color : 'transparent',
                      }}>
                      {checked && <CheckCircle2 size={12} className="text-white" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Summary + Proceed */}
          <div className="px-6 py-5">
            {/* Compliance bar */}
            <div className="flex items-center justify-between mb-2 text-xs">
              <span className="text-slate-400">{t('ppe.compliance')}: <strong className="text-white">{wornCount}/5</strong></span>
              <span style={{ color: wornCount === 5 ? '#4ADE80' : wornCount >= 3 ? '#F59E0B' : '#F87171' }}
                className="font-bold">
                {wornCount === 5 ? 'Full Compliance' : wornCount >= 3 ? 'Partial' : 'Low PPE'}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full mb-4 overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.08)' }}>
              <motion.div
                animate={{ width: `${(wornCount / 5) * 100}%` }}
                transition={{ duration: 0.4 }}
                className="h-full rounded-full"
                style={{
                  background: wornCount === 5 ? '#4ADE80' : wornCount >= 3 ? '#F59E0B' : '#F87171'
                }}
              />
            </div>

            <motion.button
              type="button"
              onClick={() => onProceed(ppe)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn btn-primary py-3 text-sm font-bold flex items-center justify-center gap-2"
              style={{ boxShadow: '0 0 20px rgba(37,99,235,0.4)' }}
            >
              {t('ppe.proceed')}
              <ArrowRight size={16} />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
