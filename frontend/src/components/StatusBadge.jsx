/**
 * StatusBadge & SeverityBadge — dark industrial theme
 * Preserves all existing class names for backward compatibility
 */

import { AlertTriangle, Circle, CheckCircle, Clock, AlertOctagon } from 'lucide-react';

const STATUS_STYLES = {
  'Open':        'badge badge-open',
  'In Progress': 'badge badge-inprogress',
  'Resolved':    'badge badge-resolved',
};

const SEVERITY_STYLES = {
  'Low':      'badge badge-low',
  'Medium':   'badge badge-medium',
  'High':     'badge badge-high',
  'Critical': 'badge badge-critical',
};

const STATUS_ICONS = {
  'Open':        AlertOctagon,
  'In Progress': Clock,
  'Resolved':    CheckCircle,
};

const SEVERITY_ICONS = {
  'Critical': AlertTriangle,
  'High':     AlertTriangle,
  'Medium':   Circle,
  'Low':      Circle,
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'badge';
  const Icon = STATUS_ICONS[status];
  return (
    <span className={cls}>
      {Icon && <Icon size={10} strokeWidth={2.5} />}
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const cls = SEVERITY_STYLES[severity] || 'badge';
  const Icon = SEVERITY_ICONS[severity];
  return (
    <span className={cls}>
      {Icon && <Icon size={10} strokeWidth={2.5} />}
      {severity}
    </span>
  );
}
