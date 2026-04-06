import React, { useEffect, useState } from 'react';
import { Activity, Flame, Droplets, Dumbbell, TrendingUp, Scale } from 'lucide-react';
import { calcAPI } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MetricCard from '../MetricCard.jsx';
import MacroRing from '../MacroRing.jsx';
import WaterTracker from '../WaterTracker.jsx';

const BMI_COLOR = (bmi) => {
  if (!bmi) return 'brand';
  if (bmi < 18.5) return 'blue';
  if (bmi < 25) return 'green';
  if (bmi < 30) return 'brand';
  return 'red';
};

const GOAL_LABEL = { lose_fat: 'Perder Grasa', gain_muscle: 'Ganar Músculo', maintain: 'Mantener' };

export default function ClientHome() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calcAPI.getLatestMetrics()
      .then(({ data }) => setMetrics(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Dashboard</span>
        </div>
        <h1 className="section-title">HOLA, {user?.name?.split(' ')[0]?.toUpperCase()}</h1>
        <p className="text-white/40 text-sm font-body mt-1">
          {metrics ? `Objetivo: ${GOAL_LABEL[metrics.goal] || 'Sin definir'}` : 'Completa tu perfil para ver tus métricas'}
        </p>
      </div>

      {!metrics ? (
        <div className="card border-brand-500/30 border-dashed text-center py-12 animate-fade-up">
          <Scale size={40} className="text-brand-500/40 mx-auto mb-3" />
          <p className="text-white/60 font-body mb-4">Aún no tienes métricas registradas</p>
          <p className="text-white/30 text-sm">Ve a "Mis Métricas" para calcular tu IMC, TDEE y macros</p>
        </div>
      ) : (
        <>
          {/* Métricas principales */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <MetricCard
              label="IMC"
              value={metrics.bmi}
              sub={metrics.bmi_category}
              color={BMI_COLOR(metrics.bmi)}
              icon={Scale}
              progress={Math.min((metrics.bmi / 40) * 100, 100)}
            />
            <MetricCard
              label="TDEE"
              value={Math.round(metrics.tdee)}
              unit="kcal"
              sub="Gasto energético diario"
              color="blue"
              icon={Flame}
            />
            <MetricCard
              label="Objetivo"
              value={Math.round(metrics.target_calories)}
              unit="kcal"
              sub={GOAL_LABEL[metrics.goal]}
              color="green"
              icon={Activity}
            />
            <MetricCard
              label="Peso"
              value={metrics.weight_kg}
              unit="kg"
              sub={`${metrics.height_cm} cm · ${metrics.age} años`}
              color="purple"
              icon={TrendingUp}
            />
          </div>

          {/* Macros + Agua */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card animate-fade-up animate-delay-200">
              <div className="flex items-center gap-2 mb-4">
                <Flame size={16} className="text-brand-400" />
                <span className="font-semibold text-white text-sm">Distribución de Macros</span>
              </div>
              <MacroRing
                protein={metrics.protein_g}
                fat={metrics.fat_g}
                carbs={metrics.carbs_g}
                total={metrics.target_calories}
              />
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-dark-600">
                {[
                  { label: 'Proteína', val: metrics.protein_g, color: 'text-brand-400' },
                  { label: 'Grasas', val: metrics.fat_g, color: 'text-blue-400' },
                  { label: 'Carbos', val: metrics.carbs_g, color: 'text-purple-400' },
                ].map(m => (
                  <div key={m.label} className="text-center">
                    <div className={`font-display text-xl ${m.color}`}>{Math.round(m.val)}<span className="text-xs font-mono">g</span></div>
                    <div className="text-white/30 text-xs">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="animate-fade-up animate-delay-300">
              <WaterTracker targetMl={metrics.water_ml || 2500} />
            </div>
          </div>

          {/* BMR info */}
          <div className="card bg-gradient-to-r from-dark-800 to-dark-700 border-dark-500 animate-fade-up animate-delay-400">
            <div className="flex items-center gap-2 mb-3">
              <Dumbbell size={16} className="text-brand-400" />
              <span className="font-semibold text-white text-sm">Metabolismo Basal (BMR)</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="font-display text-5xl text-brand-400">{Math.round(metrics.bmr)}</span>
              <span className="text-white/40 font-mono text-sm mb-1">kcal/día en reposo</span>
            </div>
            <p className="text-white/30 text-xs mt-2 font-body">
              Calculado con Mifflin-St Jeor · Factor de actividad: ×{metrics.activity_level}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
