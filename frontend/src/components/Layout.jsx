import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Dumbbell, LogOut, Menu, X, ChevronRight } from 'lucide-react';

export default function Layout({ children, navItems, title }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState(navItems[0]?.id);

  const currentItem = navItems.find(n => n.id === active);

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-dark-800 border-r border-dark-600
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-dark-600">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Dumbbell size={16} className="text-white" />
          </div>
          <div>
            <div className="font-display text-lg tracking-widest text-white leading-none">GYMTRAINER</div>
            <div className="text-white/30 text-xs font-mono mt-0.5">{title}</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActive(item.id); setSidebarOpen(false); }}
              className={`sidebar-link w-full ${active === item.id ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span className="flex-1 text-left">{item.label}</span>
              {active === item.id && <ChevronRight size={14} className="text-brand-400" />}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-dark-600">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-dark-700">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
              <span className="text-brand-400 font-display text-sm">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">{user?.name}</div>
              <div className="text-white/30 text-xs font-mono truncate">{user?.role}</div>
            </div>
            <button onClick={logout} className="text-white/30 hover:text-red-400 transition-colors p-1">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar mobile */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-dark-800 border-b border-dark-600">
          <button onClick={() => setSidebarOpen(true)} className="text-white/50 hover:text-white">
            <Menu size={20} />
          </button>
          <span className="font-display text-lg tracking-widest text-white">{currentItem?.label}</span>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {currentItem && <currentItem.component />}
        </main>
      </div>
    </div>
  );
}
