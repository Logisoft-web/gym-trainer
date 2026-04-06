import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Dumbbell, Eye, EyeOff, Zap } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'superadmin') navigate('/superadmin');
      else if (user.role === 'gym_admin' || user.role === 'trainer') navigate('/gym');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex overflow-hidden">
      {/* Panel izquierdo — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        {/* Fondo con gradiente y textura */}
        <div className="absolute inset-0 bg-gradient-to-br from-dark-800 via-dark-900 to-dark-900" />
        <div className="absolute inset-0 opacity-30"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, rgba(249,115,22,0.15) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(249,115,22,0.08) 0%, transparent 50%)' }} />
        {/* Grid decorativo */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center glow-orange">
            <Dumbbell size={20} className="text-white" />
          </div>
          <span className="font-display text-2xl tracking-widest text-white">GYMTRAINER</span>
        </div>

        {/* Texto central */}
        <div className="relative space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-px bg-brand-500" />
              <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Plataforma SaaS</span>
            </div>
            <h1 className="font-display text-6xl xl:text-7xl leading-none text-white">
              TRANSFORMA<br />
              <span className="text-gradient">TU CUERPO</span><br />
              CON DATOS
            </h1>
          </div>
          <p className="text-white/40 font-body text-base max-w-sm leading-relaxed">
            Gestión inteligente de entrenamientos, nutrición y métricas para gimnasios modernos.
          </p>
          {/* Stats decorativos */}
          <div className="flex gap-8 pt-4">
            {[['IMC', 'Calculado'], ['TDEE', 'Preciso'], ['1RM', 'Brzycki']].map(([val, label]) => (
              <div key={val}>
                <div className="font-display text-2xl text-brand-400">{val}</div>
                <div className="text-white/30 text-xs font-mono">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative text-white/20 text-xs font-mono">
          © 2024 GymTrainer · LogiSoft-Web
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm space-y-8 animate-fade-up">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 justify-center">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <Dumbbell size={18} className="text-white" />
            </div>
            <span className="font-display text-xl tracking-widest text-white">GYMTRAINER</span>
          </div>

          <div>
            <h2 className="font-display text-4xl tracking-wider text-white">ACCEDER</h2>
            <p className="text-white/40 text-sm mt-1 font-body">Ingresa tus credenciales para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Correo electrónico</label>
              <input
                type="email"
                className="input"
                placeholder="tu@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm font-body flex items-center gap-2">
                <Zap size={14} />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Dumbbell size={16} />
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>

          <div className="border-t border-dark-600 pt-6">
            <p className="text-white/20 text-xs font-mono text-center">
              ¿Sin cuenta? Contacta al administrador de tu gimnasio
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
