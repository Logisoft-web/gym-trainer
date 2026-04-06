import React from 'react';

export default function MacroRing({ protein, fat, carbs, total }) {
  if (!total) return null;
  const pPct = Math.round((protein * 4 / total) * 100);
  const fPct = Math.round((fat * 9 / total) * 100);
  const cPct = 100 - pPct - fPct;

  const size = 120;
  const r = 44;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;

  const segments = [
    { pct: pPct, color: '#f97316', label: 'Proteína', grams: protein, unit: 'g' },
    { pct: fPct, color: '#3b82f6', label: 'Grasas', grams: fat, unit: 'g' },
    { pct: cPct, color: '#a855f7', label: 'Carbos', grams: carbs, unit: 'g' },
  ];

  let offset = 0;
  const arcs = segments.map((seg) => {
    const dash = (seg.pct / 100) * circ;
    const gap = circ - dash;
    const arc = { ...seg, dash, gap, offset };
    offset += dash;
    return arc;
  });

  return (
    <div className="flex items-center gap-6">
      <div className="relative flex-shrink-0">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1a1a1a" strokeWidth="12" />
          {arcs.map((arc, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none"
              stroke={arc.color} strokeWidth="12"
              strokeDasharray={`${arc.dash} ${arc.gap}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="round"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl text-white leading-none">{Math.round(total)}</span>
          <span className="text-white/30 text-xs font-mono">kcal</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: seg.color }} />
            <div>
              <div className="text-white/60 text-xs font-body">{seg.label}</div>
              <div className="text-white font-mono text-sm font-medium">{Math.round(seg.grams)}g</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
