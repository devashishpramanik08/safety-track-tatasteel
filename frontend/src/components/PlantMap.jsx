/**
 * PlantMap — Interactive SVG plant map with department zones
 * Color-coded by incident count; click to filter
 */
import { useState } from 'react';
import { motion } from 'framer-motion';

const ZONES = [
  { id: 'Blast Furnace',     x: 40,  y: 40,  w: 120, h: 80,  abbr: 'BF',  label: 'Blast Furnace' },
  { id: 'Steel Melting Shop',x: 180, y: 40,  w: 120, h: 80,  abbr: 'SMS', label: 'Steel Melting' },
  { id: 'Coke Oven',         x: 320, y: 40,  w: 90,  h: 80,  abbr: 'CO',  label: 'Coke Oven' },
  { id: 'Hot Strip Mill',    x: 40,  y: 140, w: 130, h: 70,  abbr: 'HSM', label: 'Hot Strip Mill' },
  { id: 'Cold Rolling Mill', x: 190, y: 140, w: 110, h: 70,  abbr: 'CRM', label: 'Cold Rolling' },
  { id: 'Wire Rod Mill',     x: 320, y: 140, w: 90,  h: 70,  abbr: 'WRM', label: 'Wire Rod' },
  { id: 'Sinter Plant',      x: 40,  y: 230, w: 90,  h: 60,  abbr: 'SP',  label: 'Sinter Plant' },
  { id: 'Utilities',         x: 150, y: 230, w: 80,  h: 60,  abbr: 'UT',  label: 'Utilities' },
  { id: 'Maintenance',       x: 250, y: 230, w: 80,  h: 60,  abbr: 'MNT', label: 'Maintenance' },
  { id: 'Safety & Health',   x: 350, y: 230, w: 60,  h: 60,  abbr: 'S&H', label: 'Safety' },
  { id: 'HR & Admin',        x: 40,  y: 310, w: 70,  h: 50,  abbr: 'HR',  label: 'HR & Admin' },
  { id: 'IT',                x: 130, y: 310, w: 50,  h: 50,  abbr: 'IT',  label: 'IT' },
];

function getZoneColor(count) {
  if (count === 0)  return { fill: 'rgba(22,163,74,0.2)',  stroke: '#16A34A', text: '#4ADE80' };
  if (count <= 2)   return { fill: 'rgba(245,158,11,0.2)', stroke: '#F59E0B', text: '#FCD34D' };
  if (count <= 5)   return { fill: 'rgba(249,115,22,0.2)', stroke: '#F97316', text: '#FB923C' };
  return              { fill: 'rgba(220,38,38,0.22)',  stroke: '#DC2626', text: '#FCA5A5' };
}

export default function PlantMap({ incidentsByDept = [], selectedZone = null, onZoneClick }) {
  const [tooltip, setTooltip] = useState(null);

  // Build count map
  const countMap = {};
  incidentsByDept.forEach(({ _id, count }) => { countMap[_id] = count; });

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-white">Plant Zone Map</h3>
          <p className="text-[10px] text-slate-500">Click a zone to filter incidents</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-slate-500">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-green-500/40 border border-green-500" />Safe</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500/40 border border-amber-500" />Low</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-orange-500/40 border border-orange-500" />Med</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500/40 border border-red-500" />High</span>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox="0 0 450 380"
          className="w-full"
          style={{ minWidth: 320, maxHeight: 340, background: 'rgba(13,21,38,0.8)', borderRadius: 8 }}
        >
          {/* Grid lines */}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 40} x2="450" y2={i * 40} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="380" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          ))}

          {/* Label */}
          <text x="225" y="22" textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="10" fontFamily="Inter" fontWeight="600" letterSpacing="4">
            TATA STEEL JAMSHEDPUR
          </text>

          {/* Zones */}
          {ZONES.map((zone) => {
            const count = countMap[zone.id] || 0;
            const color = getZoneColor(count);
            const isSelected = selectedZone === zone.id;

            return (
              <g
                key={zone.id}
                onClick={() => onZoneClick && onZoneClick(isSelected ? null : zone.id)}
                onMouseEnter={() => setTooltip({ zone, count, color })}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: 'pointer' }}
              >
                <motion.rect
                  x={zone.x} y={zone.y + 10} width={zone.w} height={zone.h}
                  rx={6} ry={6}
                  fill={color.fill}
                  stroke={isSelected ? '#93C5FD' : color.stroke}
                  strokeWidth={isSelected ? 2 : 1}
                  whileHover={{ opacity: 0.85 }}
                  style={{ filter: isSelected ? 'drop-shadow(0 0 8px #2563EB)' : 'none' }}
                />
                <text
                  x={zone.x + zone.w / 2}
                  y={zone.y + zone.h / 2 + 10}
                  textAnchor="middle"
                  fill={color.text}
                  fontSize="11"
                  fontFamily="Inter"
                  fontWeight="700"
                >
                  {zone.abbr}
                </text>
                {count > 0 && (
                  <circle
                    cx={zone.x + zone.w - 8}
                    cy={zone.y + 16}
                    r={8}
                    fill={color.stroke}
                  />
                )}
                {count > 0 && (
                  <text
                    x={zone.x + zone.w - 8}
                    y={zone.y + 20}
                    textAnchor="middle"
                    fill="white"
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="Inter"
                  >
                    {count}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="tooltip"
            style={{ position: 'absolute', bottom: 8, left: 8 }}
          >
            <span style={{ color: tooltip.color.text }}>{tooltip.zone.label}</span>
            <span className="text-slate-400 ml-2">— {tooltip.count} incident{tooltip.count !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {selectedZone && (
        <button
          onClick={() => onZoneClick && onZoneClick(null)}
          className="mt-2 text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
        >
          ✕ Clear zone filter: {selectedZone}
        </button>
      )}
    </div>
  );
}
