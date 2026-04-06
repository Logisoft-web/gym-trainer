import React, { useEffect, useState } from 'react';
import { Dumbbell, Plus, X, Trash2 } from 'lucide-react';
import { workoutAPI, gymAPI } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const MUSCLE_GROUPS = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Piernas', 'Glúteos', 'Core', 'Cardio'];

export default function GymWorkouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', frequency_days: 3, duration_weeks: 4, assigned_to: '',
    days: [{ day_number: 1, name: '', muscle_groups: [], exercises: [{ name: '', sets: 3, reps: 10, weight_kg: '', rest_seconds: 60 }] }]
  });

  const fetchAll = () => {
    workoutAPI.getAll().then(({ data }) => setWorkouts(data)).catch(() => {});
    if (user?.gym_id) gymAPI.getUsers(user.gym_id)
      .then(({ data }) => setClients(data.filter(u => u.role === 'client')))
      .catch(() => {});
  };
  useEffect(() => { fetchAll(); }, [user]);

  const addDay = () => setForm(f => ({
    ...f,
    days: [...f.days, { day_number: f.days.length + 1, name: '', muscle_groups: [], exercises: [{ name: '', sets: 3, reps: 10, weight_kg: '', rest_seconds: 60 }] }]
  }));

  const addExercise = (dayIdx) => setForm(f => {
    const days = [...f.days];
    days[dayIdx].exercises.push({ name: '', sets: 3, reps: 10, weight_kg: '', rest_seconds: 60 });
    return { ...f, days };
  });

  const updateDay = (dayIdx, key, val) => setForm(f => {
    const days = [...f.days];
    days[dayIdx] = { ...days[dayIdx], [key]: val };
    return { ...f, days };
  });

  const updateExercise = (dayIdx, exIdx, key, val) => setForm(f => {
    const days = [...f.days];
    days[dayIdx].exercises[exIdx] = { ...days[dayIdx].exercises[exIdx], [key]: val };
    return { ...f, days };
  });

  const toggleMuscle = (dayIdx, mg) => {
    const current = form.days[dayIdx].muscle_groups;
    const updated = current.includes(mg) ? current.filter(m => m !== mg) : [...current, mg];
    updateDay(dayIdx, 'muscle_groups', updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await workoutAPI.create(form);
      setShowForm(false);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta rutina?')) return;
    await workoutAPI.delete(id);
    fetchAll();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1"><div className="w-6 h-px bg-brand-500" /><span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Entrenamiento</span></div>
          <h1 className="section-title">RUTINAS</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus size={16} /> Nueva</button>
      </div>

      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Nueva Rutina</h3>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="label">Nombre *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label">Días/semana</label>
                <select className="input" value={form.frequency_days} onChange={e => setForm(f => ({ ...f, frequency_days: +e.target.value }))}>
                  {[1,2,3,4,5,6,7].map(d => <option key={d} value={d}>{d} días</option>)}
                </select>
              </div>
              <div><label className="label">Duración (semanas)</label>
                <input type="number" className="input" min="1" max="52" value={form.duration_weeks} onChange={e => setForm(f => ({ ...f, duration_weeks: +e.target.value }))} />
              </div>
              <div className="col-span-2"><label className="label">Asignar a Cliente</label>
                <select className="input" value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
                  <option value="">Seleccionar cliente...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            {/* Días */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="label">Días de Entrenamiento</span>
                <button type="button" onClick={addDay} className="text-brand-400 text-xs font-mono hover:text-brand-300 flex items-center gap-1">
                  <Plus size={12} /> Día
                </button>
              </div>
              {form.days.map((day, di) => (
                <div key={di} className="bg-dark-700 rounded-xl p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div><label className="label">Nombre del día</label>
                      <input className="input text-sm" placeholder={`Día ${day.day_number}`} value={day.name} onChange={e => updateDay(di, 'name', e.target.value)} />
                    </div>
                    <div><label className="label">Grupos musculares</label>
                      <div className="flex flex-wrap gap-1">
                        {MUSCLE_GROUPS.map(mg => (
                          <button key={mg} type="button" onClick={() => toggleMuscle(di, mg)}
                            className={`tag transition-all ${day.muscle_groups.includes(mg) ? 'bg-brand-500/20 text-brand-400' : 'bg-dark-600 text-white/30 hover:text-white/50'}`}>
                            {mg}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Ejercicios */}
                  <div className="space-y-2">
                    {day.exercises.map((ex, ei) => (
                      <div key={ei} className="grid grid-cols-5 gap-1.5">
                        <input className="input text-xs col-span-2" placeholder="Ejercicio" value={ex.name} onChange={e => updateExercise(di, ei, 'name', e.target.value)} />
                        <input className="input text-xs" placeholder="Series" type="number" min="1" max="20" value={ex.sets} onChange={e => updateExercise(di, ei, 'sets', +e.target.value)} />
                        <input className="input text-xs" placeholder="Reps" type="number" min="1" max="100" value={ex.reps} onChange={e => updateExercise(di, ei, 'reps', +e.target.value)} />
                        <input className="input text-xs" placeholder="kg" type="number" min="0" step="0.5" value={ex.weight_kg} onChange={e => updateExercise(di, ei, 'weight_kg', e.target.value)} />
                      </div>
                    ))}
                    <button type="button" onClick={() => addExercise(di)} className="text-white/30 hover:text-brand-400 text-xs flex items-center gap-1 transition-colors">
                      <Plus size={11} /> Ejercicio
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Guardando...' : 'Crear Rutina'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {workouts.map((w, i) => (
          <div key={w.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Dumbbell size={15} className="text-brand-400" />
                  <span className="text-white font-medium">{w.name}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="tag bg-brand-500/10 text-brand-400">{w.frequency_days} días/sem</span>
                  <span className="tag bg-dark-600 text-white/40">{w.duration_weeks} sem</span>
                  {w.client_name && <span className="tag bg-blue-500/10 text-blue-400">{w.client_name}</span>}
                </div>
              </div>
              <button onClick={() => handleDelete(w.id)} className="btn-danger py-1.5 px-3 text-xs flex items-center gap-1">
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
        {workouts.length === 0 && (
          <div className="card border-dashed border-dark-500 text-center py-10">
            <Dumbbell size={32} className="text-white/20 mx-auto mb-2" />
            <p className="text-white/40 text-sm">Sin rutinas creadas</p>
          </div>
        )}
      </div>
    </div>
  );
}
