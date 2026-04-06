import React, { useEffect, useState } from 'react';
import { Users, Plus, X } from 'lucide-react';
import { gymAPI } from '../../services/api.js';

export default function SuperUsers() {
  const [gyms, setGyms] = useState([]);
  const [selectedGym, setSelectedGym] = useState('');
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'gym_admin', gym_id: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { gymAPI.getGyms().then(({ data }) => setGyms(data)).catch(() => {}); }, []);
  useEffect(() => {
    if (selectedGym) gymAPI.getUsers(selectedGym).then(({ data }) => setUsers(data)).catch(() => {});
  }, [selectedGym]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await gymAPI.createUser({ ...form, gym_id: form.gym_id || selectedGym });
      setShowForm(false);
      if (selectedGym) gymAPI.getUsers(selectedGym).then(({ data }) => setUsers(data));
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const ROLE_COLORS = { gym_admin: 'bg-brand-500/10 text-brand-400', trainer: 'bg-blue-500/10 text-blue-400', client: 'bg-purple-500/10 text-purple-400' };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1"><div className="w-6 h-px bg-brand-500" /><span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Gestión</span></div>
          <h1 className="section-title">USUARIOS</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus size={16} /> Nuevo</button>
      </div>

      <div>
        <label className="label">Filtrar por Gimnasio</label>
        <select className="input" value={selectedGym} onChange={e => setSelectedGym(e.target.value)}>
          <option value="">Seleccionar gimnasio...</option>
          {gyms.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Nuevo Usuario</h3>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Nombre *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label">Usuario *</label><input className="input" required value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
              <div><label className="label">Contraseña *</label><input type="password" className="input" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
              <div><label className="label">Rol</label>
                <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="gym_admin">Gym Admin</option>
                  <option value="trainer">Entrenador</option>
                  <option value="client">Cliente</option>
                </select>
              </div>
              <div className="col-span-2"><label className="label">Gimnasio</label>
                <select className="input" value={form.gym_id} onChange={e => setForm(f => ({ ...f, gym_id: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {gyms.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Creando...' : 'Crear Usuario'}</button>
            </div>
          </form>
        </div>
      )}

      {selectedGym && (
        <div className="space-y-2">
          {users.map((u, i) => (
            <div key={u.id} className="card-hover animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-dark-600 flex items-center justify-center flex-shrink-0">
                  <span className="font-display text-sm text-white/60">{u.name?.[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-sm font-medium">{u.name}</span>
                    <span className={`badge ${ROLE_COLORS[u.role] || 'bg-dark-600 text-white/40'}`}>{u.role}</span>
                  </div>
                  <div className="text-white/30 text-xs font-mono">{u.username}</div>
                </div>
                <span className={`badge ${u.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {u.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="text-white/30 text-sm text-center py-6">Sin usuarios en este gimnasio</p>}
        </div>
      )}
    </div>
  );
}
