import React, { useEffect, useState } from 'react';
import { Building2, Users, TrendingUp, Zap } from 'lucide-react';
import { gymAPI } from '../../services/api.js';
import MetricCard from '../MetricCard.jsx';

export default function SuperHome() {
  const [gyms, setGyms] = useState([]);
  useEffect(() => { gymAPI.getGyms().then(({ data }) => setGyms(data)).catch(() => {}); }, []);

  const totalMembers = gyms.reduce((s, g) => s + parseInt(g.member_count || 0), 0);
  const activeGyms = gyms.filter(g => g.is_active).length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Global</span>
        </div>
        <h1 className="section-title">PANEL GLOBAL</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <MetricCard label="Gimnasios Activos" value={activeGyms} sub={`${gyms.length} total`} color="brand" icon={Building2} />
        <MetricCard label="Total Miembros" value={totalMembers} sub="Todos los gimnasios" color="blue" icon={Users} />
        <MetricCard label="Plataforma" value="v1.0" sub="GymTrainer SaaS" color="green" icon={Zap} />
      </div>

      <div className="card animate-fade-up animate-delay-200">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Building2 size={16} className="text-brand-400" /> Gimnasios Registrados
        </h3>
        <div className="space-y-2">
          {gyms.map((g, i) => (
            <div key={g.id} className="flex items-center justify-between py-2.5 border-b border-dark-600 last:border-0 animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}>
              <div>
                <div className="text-white font-medium text-sm">{g.name}</div>
                <div className="text-white/30 text-xs font-mono">{g.email || 'Sin email'}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/40 text-xs font-mono">{g.member_count} miembros</span>
                <span className={`badge ${g.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {g.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          ))}
          {gyms.length === 0 && <p className="text-white/30 text-sm text-center py-4">Sin gimnasios registrados</p>}
        </div>
      </div>
    </div>
  );
}
