/**
 * IncidentTimeline — vertical animated timeline for incident lifecycle
 */
import { motion } from 'framer-motion';
import { FilePlus, UserCheck, Search, CheckCircle2, MessageSquare, MailOpen } from 'lucide-react';
import { format } from 'date-fns';

function formatTs(dateStr) {
  if (!dateStr) return null;
  try { return format(new Date(dateStr), 'dd MMM yyyy, HH:mm'); }
  catch { return '—'; }
}

export default function IncidentTimeline({ incident }) {
  const steps = [
    {
      icon: FilePlus,
      label: 'Incident Reported',
      detail: `By ${incident.reportedBy?.name || 'Unknown'}`,
      date: incident.createdAt,
      done: true,
      color: '#2563EB',
    },
    {
      icon: UserCheck,
      label: 'Received by Safety Team',
      detail: 'Under admin review',
      date: incident.status !== 'Open' ? incident.updatedAt : null,
      done: incident.status !== 'Open',
      color: '#F59E0B',
    },
    {
      icon: Search,
      label: 'Investigation In Progress',
      detail: 'Safety team analysing report',
      date: incident.status === 'In Progress' ? incident.updatedAt : null,
      done: incident.status === 'In Progress' || incident.status === 'Resolved',
      color: '#F97316',
    },
    {
      icon: CheckCircle2,
      label: 'Resolved',
      detail: incident.resolvedAt ? 'Corrective action taken' : 'Pending resolution',
      date: incident.resolvedAt,
      done: !!incident.resolvedAt,
      color: '#16A34A',
    },
  ];

  if (incident.adminRemarks) {
    steps.push({
      icon: MessageSquare,
      label: 'Admin Remarks Added',
      detail: incident.adminRemarks.slice(0, 60) + (incident.adminRemarks.length > 60 ? '…' : ''),
      date: incident.updatedAt,
      done: true,
      color: '#8B5CF6',
    });
  }

  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const Icon = step.icon;
        return (
          <motion.div
            key={step.label}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex gap-3"
          >
            {/* Left: icon + line */}
            <div className="flex flex-col items-center">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10"
                style={{
                  background: step.done ? `${step.color}22` : 'rgba(255,255,255,0.05)',
                  border: `1.5px solid ${step.done ? step.color : 'rgba(255,255,255,0.1)'}`,
                  boxShadow: step.done ? `0 0 12px ${step.color}44` : 'none',
                }}
              >
                <Icon size={14} style={{ color: step.done ? step.color : '#334155' }} />
              </div>
              {i < steps.length - 1 && (
                <div
                  className="w-0.5 flex-1 my-1"
                  style={{ background: step.done ? `${step.color}40` : 'rgba(255,255,255,0.05)', minHeight: 24 }}
                />
              )}
            </div>

            {/* Right: content */}
            <div className={`pb-4 flex-1 min-w-0 ${i === steps.length - 1 ? 'pb-0' : ''}`}>
              <p className={`text-sm font-semibold ${step.done ? 'text-white' : 'text-slate-600'}`}>
                {step.label}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{step.detail}</p>
              {step.date && (
                <p className="text-[10px] font-mono mt-1" style={{ color: step.color }}>
                  {formatTs(step.date)}
                </p>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
