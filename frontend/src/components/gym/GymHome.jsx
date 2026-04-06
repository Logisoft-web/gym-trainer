import React, { useEffect, useState } from 'react';
import { Users, Dumbbell, Utensils, TrendingUp } from 'lucide-react';
import { gymAPI } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MetricCard from '../MetricCard.jsx';

export default function GymHome() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (user?.gym_id) gymAPI.getUsers(user.gym_id).then(({ data }) => setUsers(data)).catch(() => {});
  }, [user]);

  const clients   = users.filter(u => u.role === 'client');
  const trainers  = users.filter(u => u.role === 'trainer');
  const withGoal  = clients.filter(u => u.goal);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Panel</span>
        </div>
        <h1 className="section-title">{user?.gym_name?.toUpperCase() || 'MI GIMNASIO'}</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="Clientes" value={clients.length} sub="Registrados" color="brand" icon={Users} />
        <MetricCard label="Entrenadores" value={trainers.length} sub="Activos" color="blue" icon={TrendingUp} />
        <MetricCard label="Con Objetivo" value={withGoal.length} sub="Tienen métricas" color="green" icon={Dumbbell} />
        <MetricCard label="Total" value={users.length} sub="Miembros" color="purple" icon={Utensils} />
      </div>

      {/* Últimos clientes */}
      <div className="card animate-fade-up animate-delay-200">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Users size={16} className="text-brand-400" /> Clientes Recientes
        </h3>
        <div className="space-y-2">
          {clients.slice(0, 8).map((c, i) => (
            <div key={c.id} className="flex items-center justify-between py-2 border-b border-dark-600 last:border-0 animate-fade-up"
              style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-dark-600 flex items-center justify-center">
                  <span className="font-display text-sm text-white/50">{c.name?.[0]?.toUpperCase()}</span>
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{c.name}</div>
                  <div className="text-white/30 text-xs font-mono">{c.username}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {c.bmi && <span className="tag bg-brand-500/10 text-brand-400">IMC {c.bmi}</span>}
                {c.goal && <span className="tag bg-dark-600 text-white/40 capitalize">{c.goal.replace('_', ' ')}</span>}
                <span className={`badge ${c.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {c.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          ))}
          {clients.length === 0 && <p className="text-white/30 text-sm text-center py-4">Sin clientes registrados</p>}
        </div>
      </div>
    </div>
  );
}
