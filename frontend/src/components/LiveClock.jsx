/**
 * LiveClock — industrial digital clock with live ticking
 */
import { useState, useEffect } from 'react';

function getShift(hour) {
  if (hour >= 6 && hour < 14) return { label: 'Morning Shift', code: 'A' };
  if (hour >= 14 && hour < 22) return { label: 'Evening Shift', code: 'B' };
  return { label: 'Night Shift', code: 'C' };
}

export function LiveClock({ compact = false }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const date = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const shift = getShift(now.getHours());

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        <span className="font-mono text-sm font-semibold text-white tracking-wider">{time}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <span
        className="font-mono text-xl font-bold tracking-widest leading-none"
        style={{ color: '#93C5FD', fontFamily: "'JetBrains Mono', monospace" }}
      >
        {time}
      </span>
      <span className="text-[10px] text-slate-500 mt-0.5 tracking-wide">{date}</span>
      <span className="text-[10px] tracking-wide" style={{ color: '#F59E0B' }}>
        Shift {shift.code} · {shift.label}
      </span>
    </div>
  );
}

export function ShiftBadge() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const shift = getShift(now.getHours());
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
      style={{ background: 'rgba(245,158,11,0.15)', color: '#FCD34D', border: '1px solid rgba(252,211,77,0.2)' }}>
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      {shift.label}
    </span>
  );
}

export { getShift };
