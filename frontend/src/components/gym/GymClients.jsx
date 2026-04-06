import React, { useEffect, useState } from 'react';
import { Users, Plus, X, Eye } from 'lucide-react';
import { gymAPI, calcAPI } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MetricCard from '../MetricCard.jsx';
import MacroRing from '../MacroRing.jsx';
import { Scale, Flame, Activity, Droplets } from 'lucide-react';

export default function GymClients() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [clientMetrics, setClientMetrics] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'client' });
  const [loading, setLoading] = useState(false);

  const fetchClients = () => {
    if (user?.gym_id) gymAPI.getUsers(user.gym_id)
      .then(({ data }) => setClients(data.filter(u => u.role === 'client')))
      .catch(() => {});
  };

  useEffect(() => { fetchClients(); }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await gymAPI.createUser({ ...form, role: 'client' });
      setShowForm(false);
      setForm({ name: '', username: '', password: '', role: 'client' });
      fetchClients();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const viewClient = async (client) => {
    setSelected(client);
    setClientMetrics(null);
    try {
      const { data } = await calcAPI.getLatestMetrics(client.id);
      setClientMetrics(data);
    } catch {}
  };

  const GOAL_LABEL = { lose_fat: 'Perder Grasa', gain_muscle: 'Ganar Músculo', maintain: 'Mantener' };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1"><div className="w-6 h-px bg-brand-500" /><span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Gestión</span></div>
          <h1 className="section-title">CLIENTES</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus size={16} /> Nuevo</button>
      </div>

      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Nuevo Cliente</h3>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Nombre *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label">Usuario *</label><input className="input" required value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
              <div className="col-span-2"><label className="label">Contraseña *</label><input type="password" className="input" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Creando...' : 'Crear Cliente'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Panel de detalle del cliente */}
      {selected && (
        <div className="card border-brand-500/20 animate-fade-up space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
                <span className="font-display text-lg text-brand-400">{selected.name?.[0]?.toUpperCase()}</span>
              </div>
              <div>
                <div className="text-white font-semibold">{selected.name}</div>
                <div className="text-white/30 text-xs font-mono">{selected.username}</div>
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          {clientMetrics ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <MetricCard label="IMC" value={clientMetrics.bmi} sub={clientMetrics.bmi_category} color="green" icon={Scale} />
                <MetricCard label="TDEE" value={Math.round(clientMetrics.tdee)} unit="kcal" color="blue" icon={Flame} />
                <MetricCard label="Objetivo Cal." value={Math.round(clientMetrics.target_calories)} unit="kcal" sub={GOAL_LABEL[clientMetrics.goal]} color="brand" icon={Activity} />
                <MetricCard label="Agua" value={Math.round(clientMetrics.water_ml / 100) / 10} unit="L" color="purple" icon={Droplets} />
              </div>
              <div className="card bg-dark-700">
                <MacroRing protein={clientMetrics.protein_g} fat={clientMetrics.fat_g} carbs={clientMetrics.carbs_g} total={clientMetrics.target_calories} />
              </div>
            </>
          ) : (
            <p className="text-white/30 text-sm text-center py-4">Sin métricas registradas</p>
          )}
        </div>
      )}

      {/* Lista */}
      <div className="space-y-2">
        {clients.map((c, i) => (
          <div key={c.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-dark-600 flex items-center justify-center flex-shrink-0">
                <span className="font-display text-sm text-white/50">{c.name?.[0]?.toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium">{c.name}</div>
                <div className="text-white/30 text-xs font-mono">{c.username}</div>
              </div>
              <div className="flex items-center gap-2">
                {c.bmi && <span className="tag bg-brand-500/10 text-brand-400 hidden sm:inline">IMC {c.bmi}</span>}
                {c.weight_kg && <span className="tag bg-dark-600 text-white/40 hidden sm:inline">{c.weight_kg}kg</span>}
                <button onClick={() => viewClient(c)} className="btn-ghost py-1.5 px-3 text-xs flex items-center gap-1">
                  <Eye size={12} /> Ver
                </button>
              </div>
            </div>
          </div>
        ))}
        {clients.length === 0 && (
          <div className="card border-dashed border-dark-500 text-center py-10">
            <Users size={32} className="text-white/20 mx-auto mb-2" />
            <p className="text-white/40 text-sm">Sin clientes registrados</p>
          </div>
        )}
      </div>
    </div>
  );
}
