import React, { useState } from 'react';
import { Calculator, Save, Zap } from 'lucide-react';
import { calcAPI } from '../../services/api.js';
import MetricCard from '../MetricCard.jsx';
import { Activity, Flame, Scale, Droplets } from 'lucide-react';

const ACTIVITY_OPTIONS = [
  { value: 1.2,  label: 'Sedentario', desc: 'Sin ejercicio' },
  { value: 1.375,label: 'Ligero',     desc: '1-3 días/semana' },
  { value: 1.55, label: 'Moderado',   desc: '3-5 días/semana' },
  { value: 1.725,label: 'Activo',     desc: '6-7 días/semana' },
  { value: 1.9,  label: 'Muy Activo', desc: 'Doble sesión' },
];

const GOAL_OPTIONS = [
  { value: 'lose_fat',     label: 'Perder Grasa',    desc: '-500 kcal/día' },
  { value: 'maintain',     label: 'Mantener',         desc: 'TDEE exacto' },
  { value: 'gain_muscle',  label: 'Ganar Músculo',    desc: '+500 kcal/día' },
];

export default function ClientMetricsForm() {
  const [form, setForm] = useState({
    weight_kg: '', height_cm: '', age: '', gender: 'male',
    activity_level: 1.55, goal: 'maintain',
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePreview = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await calcAPI.preview({
        ...form,
        weight_kg: +form.weight_kg, height_cm: +form.height_cm, age: +form.age,
      });
      setPreview(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error en el cálculo');
    } finally { setLoading(false); }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await calcAPI.saveMetrics({
        ...form,
        weight_kg: +form.weight_kg, height_cm: +form.height_cm, age: +form.age,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error guardando');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Calculadora</span>
        </div>
        <h1 className="section-title">MIS MÉTRICAS</h1>
      </div>

      <div className="card animate-fade-up animate-delay-100 space-y-5">
        {/* Datos básicos */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Peso (kg)</label>
            <input type="number" className="input" placeholder="70" min="20" max="300" step="0.1"
              value={form.weight_kg} onChange={e => set('weight_kg', e.target.value)} />
          </div>
          <div>
            <label className="label">Altura (cm)</label>
            <input type="number" className="input" placeholder="175" min="100" max="250"
              value={form.height_cm} onChange={e => set('height_cm', e.target.value)} />
          </div>
          <div>
            <label className="label">Edad</label>
            <input type="number" className="input" placeholder="25" min="10" max="100"
              value={form.age} onChange={e => set('age', e.target.value)} />
          </div>
          <div>
            <label className="label">Género</label>
            <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option value="male">Masculino</option>
              <option value="female">Femenino</option>
            </select>
          </div>
        </div>

        {/* Nivel de actividad */}
        <div>
          <label className="label">Nivel de Actividad</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ACTIVITY_OPTIONS.map(opt => (
              <button key={opt.value} type="button"
                onClick={() => set('activity_level', opt.value)}
                className={`p-2.5 rounded-xl border text-left transition-all duration-200
                  ${form.activity_level === opt.value
                    ? 'border-brand-500/60 bg-brand-500/10 text-white'
                    : 'border-dark-500 bg-dark-700 text-white/50 hover:border-dark-400'}`}>
                <div className="font-semibold text-xs">{opt.label}</div>
                <div className="text-xs opacity-60 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Objetivo */}
        <div>
          <label className="label">Objetivo</label>
          <div className="grid grid-cols-3 gap-2">
            {GOAL_OPTIONS.map(opt => (
              <button key={opt.value} type="button"
                onClick={() => set('goal', opt.value)}
                className={`p-3 rounded-xl border text-center transition-all duration-200
                  ${form.goal === opt.value
                    ? 'border-brand-500/60 bg-brand-500/10 text-white'
                    : 'border-dark-500 bg-dark-700 text-white/50 hover:border-dark-400'}`}>
                <div className="font-semibold text-sm">{opt.label}</div>
                <div className="text-xs opacity-60 mt-0.5 font-mono">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
            <Zap size={14} /> {error}
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={handlePreview} disabled={loading || !form.weight_kg || !form.height_cm || !form.age}
            className="btn-ghost flex-1 flex items-center justify-center gap-2">
            <Calculator size={16} /> Calcular
          </button>
          {preview && (
            <button onClick={handleSave} disabled={loading}
              className={`btn-primary flex-1 flex items-center justify-center gap-2 ${saved ? 'bg-green-500 hover:bg-green-600' : ''}`}>
              <Save size={16} /> {saved ? '¡Guardado!' : 'Guardar'}
            </button>
          )}
        </div>
      </div>

      {/* Resultados */}
      {preview && (
        <div className="space-y-4 animate-fade-up">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <MetricCard label="IMC" value={preview.bmi} sub={preview.bmi_category} color="green" icon={Scale} />
            <MetricCard label="BMR" value={Math.round(preview.bmr)} unit="kcal" sub="En reposo" color="blue" icon={Flame} />
            <MetricCard label="TDEE" value={Math.round(preview.tdee)} unit="kcal" sub="Con actividad" color="brand" icon={Activity} />
            <MetricCard label="Agua" value={Math.round(preview.water_ml / 1000 * 10) / 10} unit="L" sub="Diaria recomendada" color="purple" icon={Droplets} />
          </div>
          <div className="card border-brand-500/20 animate-fade-up animate-delay-100">
            <div className="label mb-3">Calorías Objetivo y Macros</div>
            <div className="flex items-end gap-2 mb-4">
              <span className="font-display text-5xl text-brand-400">{Math.round(preview.target_calories)}</span>
              <span className="text-white/40 font-mono text-sm mb-1">kcal/día</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Proteína', val: preview.protein_g, color: 'text-brand-400', bg: 'bg-brand-500/10' },
                { label: 'Grasas', val: preview.fat_g, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Carbos', val: preview.carbs_g, color: 'text-purple-400', bg: 'bg-purple-500/10' },
              ].map(m => (
                <div key={m.label} className={`${m.bg} rounded-xl p-3 text-center`}>
                  <div className={`font-display text-2xl ${m.color}`}>{Math.round(m.val)}<span className="text-sm font-mono">g</span></div>
                  <div className="text-white/40 text-xs mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
