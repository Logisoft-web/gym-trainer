import React, { useEffect, useState } from 'react';
import { Utensils, Plus, X } from 'lucide-react';
import { mealAPI, gymAPI } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function GymMealPlans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', total_calories: '', protein_g: '', fat_g: '', carbs_g: '', meals_per_day: 5, assigned_to: '' });

  const fetchAll = () => {
    mealAPI.getPlans().then(({ data }) => setPlans(data)).catch(() => {});
    if (user?.gym_id) gymAPI.getUsers(user.gym_id).then(({ data }) => setClients(data.filter(u => u.role === 'client'))).catch(() => {});
  };
  useEffect(() => { fetchAll(); }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await mealAPI.createPlan(form);
      setShowForm(false);
      setForm({ name: '', total_calories: '', protein_g: '', fat_g: '', carbs_g: '', meals_per_day: 5, assigned_to: '' });
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1"><div className="w-6 h-px bg-brand-500" /><span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Nutrición</span></div>
          <h1 className="section-title">PLANES ALIMENTICIOS</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus size={16} /> Nuevo</button>
      </div>

      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Nuevo Plan</h3>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="label">Nombre del Plan *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label">Calorías Totales</label><input type="number" className="input" min="500" max="10000" value={form.total_calories} onChange={e => setForm(f => ({ ...f, total_calories: e.target.value }))} /></div>
              <div><label className="label">Comidas/día</label>
                <select className="input" value={form.meals_per_day} onChange={e => setForm(f => ({ ...f, meals_per_day: +e.target.value }))}>
                  {[3,4,5,6].map(n => <option key={n} value={n}>{n} comidas</option>)}
                </select>
              </div>
              <div><label className="label">Proteína (g)</label><input type="number" className="input" min="0" value={form.protein_g} onChange={e => setForm(f => ({ ...f, protein_g: e.target.value }))} /></div>
              <div><label className="label">Grasas (g)</label><input type="number" className="input" min="0" value={form.fat_g} onChange={e => setForm(f => ({ ...f, fat_g: e.target.value }))} /></div>
              <div><label className="label">Carbohidratos (g)</label><input type="number" className="input" min="0" value={form.carbs_g} onChange={e => setForm(f => ({ ...f, carbs_g: e.target.value }))} /></div>
              <div><label className="label">Asignar a Cliente</label>
                <select className="input" value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Creando...' : 'Crear Plan'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {plans.map((p, i) => (
          <div key={p.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Utensils size={15} className="text-brand-400" />
                  <span className="text-white font-medium">{p.name}</span>
                </div>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {p.total_calories && <span className="tag bg-brand-500/10 text-brand-400">{Math.round(p.total_calories)} kcal</span>}
                  {p.protein_g && <span className="tag bg-orange-500/10 text-orange-400">{Math.round(p.protein_g)}g prot</span>}
                  {p.fat_g && <span className="tag bg-blue-500/10 text-blue-400">{Math.round(p.fat_g)}g grasas</span>}
                  {p.carbs_g && <span className="tag bg-purple-500/10 text-purple-400">{Math.round(p.carbs_g)}g carbos</span>}
                  <span className="tag bg-dark-600 text-white/40">{p.meals_per_day} comidas/día</span>
                </div>
              </div>
              <span className={`badge ${p.is_active ? 'bg-green-500/10 text-green-400' : 'bg-dark-600 text-white/30'}`}>
                {p.is_active ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
        ))}
        {plans.length === 0 && (
          <div className="card border-dashed border-dark-500 text-center py-10">
            <Utensils size={32} className="text-white/20 mx-auto mb-2" />
            <p className="text-white/40 text-sm">Sin planes alimenticios creados</p>
          </div>
        )}
      </div>
    </div>
  );
}
