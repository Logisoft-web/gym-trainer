import React, { useState } from 'react';
import { Droplets, Plus, Minus } from 'lucide-react';

export default function WaterTracker({ targetMl = 2500 }) {
  const [consumed, setConsumed] = useState(0);
  const pct = Math.min((consumed / targetMl) * 100, 100);
  const glasses = Math.round(targetMl / 250);
  const consumedGlasses = Math.round(consumed / 250);

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplets size={18} className="text-blue-400" />
          <span className="font-semibold text-white text-sm">Hidratación</span>
        </div>
        <span className="text-white/40 text-xs font-mono">{(consumed/1000).toFixed(1)}L / {(targetMl/1000).toFixed(1)}L</span>
      </div>

      {/* Barra de agua animada */}
      <div className="relative h-16 bg-dark-700 rounded-xl overflow-hidden border border-dark-500">
        <div
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-700 ease-out"
          style={{ height: `${pct}%` }}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-blue-300/30 animate-pulse-slow" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-2xl text-white drop-shadow">{Math.round(pct)}%</span>
        </div>
      </div>

      {/* Vasos */}
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: glasses }).map((_, i) => (
          <div key={i}
            className={`w-7 h-7 rounded-lg border transition-all duration-300 flex items-center justify-center
              ${i < consumedGlasses ? 'bg-blue-500/30 border-blue-500/50' : 'bg-dark-700 border-dark-500'}`}>
            <Droplets size={12} className={i < consumedGlasses ? 'text-blue-400' : 'text-white/20'} />
          </div>
        ))}
      </div>

      {/* Controles */}
      <div className="flex items-center gap-3">
        <button onClick={() => setConsumed(Math.max(0, consumed - 250))}
          className="btn-ghost flex-1 flex items-center justify-center gap-1 py-2 text-sm">
          <Minus size={14} /> 250ml
        </button>
        <button onClick={() => setConsumed(Math.min(targetMl + 500, consumed + 250))}
          className="btn-primary flex-1 flex items-center justify-center gap-1 py-2 text-sm">
          <Plus size={14} /> 250ml
        </button>
      </div>
    </div>
  );
}
