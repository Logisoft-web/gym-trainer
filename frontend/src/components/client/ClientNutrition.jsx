import React, { useState, useEffect, useRef } from 'react';
import { Utensils, Camera, CheckCircle, Circle, Plus, Calendar } from 'lucide-react';
import { mealAPI } from '../../services/api.js';

const MEAL_TYPES = [
  { value: 'breakfast',       label: 'Desayuno',       emoji: '🌅' },
  { value: 'morning_snack',   label: 'Media Mañana',   emoji: '🍎' },
  { value: 'lunch',           label: 'Almuerzo',       emoji: '🍽️' },
  { value: 'afternoon_snack', label: 'Merienda',       emoji: '🥜' },
  { value: 'dinner',          label: 'Cena',           emoji: '🌙' },
];

export default function ClientNutrition() {
  const [logs, setLogs] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ description: '', meal_type: 'breakfast', estimated_calories: '', macros_met: false });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const fetchLogs = () => {
    mealAPI.getLogs(null, date).then(({ data }) => setLogs(data)).catch(() => {});
  };

  useEffect(() => { fetchLogs(); }, [date]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('description', form.description);
      fd.append('meal_type', form.meal_type);
      fd.append('estimated_calories', form.estimated_calories || '');
      fd.append('macros_met', form.macros_met);
      if (photo) fd.append('photo', photo);
      await mealAPI.createLog(fd);
      setShowForm(false);
      setForm({ description: '', meal_type: 'breakfast', estimated_calories: '', macros_met: false });
      setPhoto(null); setPhotoPreview(null);
      fetchLogs();
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const toggleMacros = async (log) => {
    await mealAPI.updateLog(log.id, { macros_met: !log.macros_met });
    fetchLogs();
  };

  const macrosMet = logs.filter(l => l.macros_met).length;
  const totalCals = logs.reduce((s, l) => s + (l.estimated_calories || 0), 0);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Diario</span>
        </div>
        <h1 className="section-title">NUTRICIÓN</h1>
      </div>

      {/* Selector de fecha + resumen */}
      <div className="card animate-fade-up animate-delay-100">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-brand-400" />
            <input type="date" className="input w-auto bg-transparent border-0 p-0 text-white font-mono text-sm focus:ring-0"
              value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="flex gap-4 text-sm">
            <div className="text-center">
              <div className="font-display text-xl text-brand-400">{Math.round(totalCals)}</div>
              <div className="text-white/30 text-xs">kcal</div>
            </div>
            <div className="text-center">
              <div className="font-display text-xl text-green-400">{macrosMet}/{logs.length}</div>
              <div className="text-white/30 text-xs">macros</div>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de comidas */}
      <div className="space-y-3">
        {logs.length === 0 && (
          <div className="card border-dashed border-dark-500 text-center py-10 animate-fade-up">
            <Utensils size={32} className="text-white/20 mx-auto mb-2" />
            <p className="text-white/40 text-sm">Sin registros para este día</p>
          </div>
        )}
        {logs.map((log, i) => {
          const mealType = MEAL_TYPES.find(m => m.value === log.meal_type);
          return (
            <div key={log.id} className={`card-hover animate-fade-up`} style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex gap-3">
                {log.photo_url ? (
                  <img src={log.photo_url} alt="comida" className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-dark-500" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-dark-700 flex items-center justify-center flex-shrink-0 text-2xl border border-dark-500">
                    {mealType?.emoji || '🍽️'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-white/40 text-xs font-mono">{mealType?.label}</span>
                      <p className="text-white text-sm font-body mt-0.5 leading-snug">{log.description}</p>
                    </div>
                    {log.estimated_calories && (
                      <span className="text-brand-400 font-mono text-xs flex-shrink-0">{log.estimated_calories} kcal</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-white/20 text-xs font-mono">
                      {new Date(log.logged_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button onClick={() => toggleMacros(log)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition-colors
                        ${log.macros_met ? 'text-green-400' : 'text-white/30 hover:text-white/60'}`}>
                      {log.macros_met ? <CheckCircle size={14} /> : <Circle size={14} />}
                      Macros cumplidos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Formulario nuevo registro */}
      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Plus size={16} className="text-brand-400" /> Registrar Comida
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Tipo de Comida</label>
              <div className="grid grid-cols-5 gap-1.5">
                {MEAL_TYPES.map(m => (
                  <button key={m.value} type="button"
                    onClick={() => setForm(f => ({ ...f, meal_type: m.value }))}
                    className={`p-2 rounded-xl border text-center transition-all text-xs
                      ${form.meal_type === m.value ? 'border-brand-500/60 bg-brand-500/10' : 'border-dark-500 bg-dark-700 text-white/40'}`}>
                    <div className="text-lg">{m.emoji}</div>
                    <div className="mt-0.5 hidden sm:block">{m.label.split(' ')[0]}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Descripción</label>
              <textarea className="input resize-none" rows={2} placeholder="Ej: Arroz con pollo y ensalada..."
                value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Calorías estimadas</label>
                <input type="number" className="input" placeholder="450" min="0" max="5000"
                  value={form.estimated_calories} onChange={e => setForm(f => ({ ...f, estimated_calories: e.target.value }))} />
              </div>
              <div>
                <label className="label">Foto (opcional)</label>
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="input flex items-center gap-2 text-white/40 hover:text-white/70 cursor-pointer">
                  <Camera size={14} />
                  {photo ? photo.name.slice(0, 15) + '...' : 'Subir foto'}
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </div>
            </div>
            {photoPreview && (
              <img src={photoPreview} alt="preview" className="w-full h-32 object-cover rounded-xl border border-dark-500" />
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-brand-500"
                checked={form.macros_met} onChange={e => setForm(f => ({ ...f, macros_met: e.target.checked }))} />
              <span className="text-white/60 text-sm">Cumplí con mis macros en esta comida</span>
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <button onClick={() => setShowForm(true)} className="btn-primary w-full flex items-center justify-center gap-2 animate-fade-up">
          <Plus size={16} /> Registrar Comida
        </button>
      )}
    </div>
  );
}
