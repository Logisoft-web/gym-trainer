import React, { useEffect, useState } from 'react';
import { Dumbbell, ChevronDown, ChevronUp, Clock, RotateCcw } from 'lucide-react';
import { workoutAPI } from '../../services/api.js';

export default function ClientWorkouts() {
  const [workouts, setWorkouts] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [detail, setDetail] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workoutAPI.getAll().then(({ data }) => setWorkouts(data)).finally(() => setLoading(false));
  }, []);

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detail[id]) {
      const { data } = await workoutAPI.getDetail(id);
      setDetail(d => ({ ...d, [id]: data }));
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Entrenamiento</span>
        </div>
        <h1 className="section-title">MIS RUTINAS</h1>
      </div>

      {workouts.length === 0 ? (
        <div className="card border-dashed border-dark-500 text-center py-12">
          <Dumbbell size={40} className="text-white/20 mx-auto mb-3" />
          <p className="text-white/40">Tu entrenador aún no te ha asignado rutinas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {workouts.map((w, i) => (
            <div key={w.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <button className="w-full text-left" onClick={() => toggleExpand(w.id)}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{w.name}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="tag bg-brand-500/10 text-brand-400">{w.frequency_days} días/sem</span>
                      <span className="tag bg-dark-600 text-white/40">{w.duration_weeks} semanas</span>
                    </div>
                  </div>
                  {expanded === w.id ? <ChevronUp size={18} className="text-white/40" /> : <ChevronDown size={18} className="text-white/40" />}
                </div>
              </button>

              {expanded === w.id && detail[w.id] && (
                <div className="mt-4 pt-4 border-t border-dark-600 space-y-3">
                  {detail[w.id].days?.map(day => (
                    <div key={day.id} className="bg-dark-700 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 rounded-lg bg-brand-500/20 flex items-center justify-center">
                          <span className="text-brand-400 font-display text-xs">{day.day_number}</span>
                        </div>
                        <span className="text-white font-medium text-sm">{day.name || `Día ${day.day_number}`}</span>
                        {day.muscle_groups?.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {day.muscle_groups.map(mg => (
                              <span key={mg} className="tag bg-dark-600 text-white/40 text-xs">{mg}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        {day.exercises?.map(ex => (
                          <div key={ex.id} className="flex items-center justify-between text-sm py-1.5 border-b border-dark-600 last:border-0">
                            <span className="text-white/80">{ex.name}</span>
                            <div className="flex items-center gap-3 text-white/40 font-mono text-xs">
                              <span>{ex.sets}×{ex.reps}</span>
                              {ex.weight_kg && <span>{ex.weight_kg}kg</span>}
                              <span className="flex items-center gap-1"><Clock size={10} />{ex.rest_seconds}s</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
