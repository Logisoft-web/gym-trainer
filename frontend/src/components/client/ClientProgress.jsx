import React, { useEffect, useState, useRef } from 'react';
import { Camera, Plus, Scale } from 'lucide-react';
import { mealAPI } from '../../services/api.js';

export default function ClientProgress() {
  const [photos, setPhotos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ notes: '', weight_kg: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const fetchPhotos = () => mealAPI.getProgress().then(({ data }) => setPhotos(data)).catch(() => {});
  useEffect(() => { fetchPhotos(); }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      if (form.notes) fd.append('notes', form.notes);
      if (form.weight_kg) fd.append('weight_kg', form.weight_kg);
      await mealAPI.addProgress(fd);
      setShowForm(false);
      setFile(null); setPreview(null);
      setForm({ notes: '', weight_kg: '' });
      fetchPhotos();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-px bg-brand-500" />
          <span className="text-brand-400 font-mono text-xs tracking-widest uppercase">Registro</span>
        </div>
        <h1 className="section-title">MI PROGRESO</h1>
      </div>

      {/* Grid de fotos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {photos.map((p, i) => (
          <div key={p.id} className="relative group rounded-xl overflow-hidden border border-dark-600 animate-fade-up"
            style={{ animationDelay: `${i * 60}ms` }}>
            <img src={p.photo_url} alt="progreso" className="w-full aspect-square object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
              {p.weight_kg && (
                <div className="flex items-center gap-1 text-white text-xs font-mono">
                  <Scale size={10} /> {p.weight_kg} kg
                </div>
              )}
              <div className="text-white/60 text-xs">
                {new Date(p.taken_at).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
              {p.notes && <div className="text-white/80 text-xs mt-0.5 truncate">{p.notes}</div>}
            </div>
          </div>
        ))}

        {/* Botón agregar */}
        <button onClick={() => setShowForm(true)}
          className="aspect-square rounded-xl border-2 border-dashed border-dark-500 hover:border-brand-500/50 flex flex-col items-center justify-center gap-2 text-white/30 hover:text-brand-400 transition-all duration-200">
          <Plus size={24} />
          <span className="text-xs font-body">Agregar</span>
        </button>
      </div>

      {/* Formulario */}
      {showForm && (
        <div className="card border-brand-500/30 animate-fade-up space-y-4">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Camera size={16} className="text-brand-400" /> Nueva Foto de Progreso
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <button type="button" onClick={() => fileRef.current?.click()}
                className={`w-full h-40 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all
                  ${preview ? 'border-brand-500/40 p-0 overflow-hidden' : 'border-dark-500 hover:border-brand-500/40 text-white/30 hover:text-white/60'}`}>
                {preview ? (
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <><Camera size={28} /><span className="text-sm">Seleccionar foto</span></>
                )}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Peso actual (kg)</label>
                <input type="number" className="input" placeholder="70.5" step="0.1" min="20" max="300"
                  value={form.weight_kg} onChange={e => setForm(f => ({ ...f, weight_kg: e.target.value }))} />
              </div>
              <div>
                <label className="label">Notas</label>
                <input type="text" className="input" placeholder="Semana 4..."
                  value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setShowForm(false); setFile(null); setPreview(null); }} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" disabled={loading || !file} className="btn-primary flex-1">
                {loading ? 'Subiendo...' : 'Guardar Foto'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
