import React from 'react';

export default function MetricCard({ label, value, unit, sub, color = 'brand', icon: Icon, progress }) {
  const colors = {
    brand: { text: 'text-brand-400', bg: 'bg-brand-500/10', border: 'border-brand-500/20', fill: 'bg-brand-500' },
    blue:  { text: 'text-blue-400',  bg: 'bg-blue-500/10',  border: 'border-blue-500/20',  fill: 'bg-blue-500' },
    green: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', fill: 'bg-green-500' },
    purple:{ text: 'text-purple-400',bg: 'bg-purple-500/10',border: 'border-purple-500/20',fill: 'bg-purple-500' },
    red:   { text: 'text-red-400',   bg: 'bg-red-500/10',   border: 'border-red-500/20',   fill: 'bg-red-500' },
  };
  const c = colors[color] || colors.brand;

  return (
    <div className={`stat-card border ${c.border} animate-fade-up`}>
      <div className="flex items-start justify-between mb-3">
        <span className="label">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg ${c.bg} flex items-center justify-center`}>
            <Icon size={16} className={c.text} />
          </div>
        )}
      </div>
      <div className="flex items-end gap-1.5">
        <span className={`font-display text-4xl leading-none ${c.text}`}>{value ?? '—'}</span>
        {unit && <span className="text-white/40 text-sm font-mono mb-1">{unit}</span>}
      </div>
      {sub && <p className="text-white/40 text-xs font-body mt-1.5">{sub}</p>}
      {progress !== undefined && (
        <div className="progress-bar mt-3">
          <div className={`progress-fill ${c.fill}`} style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
    </div>
  );
}
