import React, { useEffect, useState } from 'react';
import { Building2, Plus, X } from 'lucide-react';
import { gymAPI } from '../../services/api.js';

export default function SuperGyms() {
  const [gyms, setGyms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);

  const fetch = () => gymAPI.getGyms().then(({ data }) => setGyms(data)).catch(() => {});
  useEffect(() => { fetch(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await gymAPI.createGym(form); setShowForm(false); setForm({ name: '', address: '', phone: '', email: '' }); fetch(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1"><div className="w-6 h-px bg-brand-500" /><span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Gestión</span></div>
          <h1 className="section-title">GIMNASIOS</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo
        </button>
      </div>

      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Nuevo Gimnasio</h3>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="label">Nombre *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
              <div><label className="label">Teléfono</label><input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
              <div className="col-span-2"><label className="label">Dirección</label><input className="input" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Creando...' : 'Crear Gimnasio'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {gyms.map((g, i) => (
          <div key={g.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                <Building2 size={18} className="text-brand-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">{g.name}</span>
                  <span className={`badge ${g.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {g.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="text-white/30 text-xs font-mono mt-0.5">{g.email || g.address || 'Sin datos'}</div>
              </div>
              <span className="text-white/30 text-xs font-mono">{g.member_count} miembros</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
