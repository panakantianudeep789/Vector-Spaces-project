import { useEffect, useState } from 'react';
import {
  Activity,
  Compass,
  GitBranch,
  Home,
  Info,
  Layers,
  Menu,
  Moon,
  Palette,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api/client';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home Dashboard', icon: Home, group: 'Overview' },
  { id: 'playground', label: 'Vector Playground', icon: Compass, badge: 'M1', group: 'Modules' },
  { id: 'independence', label: 'Linear Independence', icon: GitBranch, badge: 'M2', group: 'Modules' },
  { id: 'basis', label: 'Basis & Dimension', icon: Layers, badge: 'M3', group: 'Modules' },
  { id: 'rgb', label: 'RGB Color Simulator', icon: Palette, badge: 'M4', group: 'Modules' },
  { id: 'sensor', label: 'Sensor Data Analyzer', icon: Activity, badge: 'M5', group: 'Modules' },
  { id: 'about', label: 'About Project', icon: Info, group: 'Documentation' },
];

export default function Layout({ activePage, onNavigate, children }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendOk, setBackendOk] = useState(null);

  useEffect(() => {
    let mounted = true;
    api
      .health()
      .then(() => mounted && setBackendOk(true))
      .catch(() => mounted && setBackendOk(false));
    return () => {
      mounted = false;
    };
  }, [activePage]);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const activeItem = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const groups = ['Overview', 'Modules', 'Documentation'];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            V
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
              VectorSpace Studio
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Module 2 • Linear Algebra
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {groups.map((group) => (
          <div key={group} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
              {group}
            </div>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white hover:translate-x-0.5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/50">
          <span className="text-slate-600 dark:text-slate-400 font-medium">Backend API</span>
          <span className="flex items-center gap-1.5 font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                backendOk === true
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                  : backendOk === false
                  ? 'bg-rose-500'
                  : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span
              className={
                backendOk === true
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : backendOk === false
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400'
              }
            >
              {backendOk === true ? 'Connected' : backendOk === false ? 'Offline' : 'Checking'}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-indigo-400" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/95 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">{activeItem.label}</span>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </header>

        {/* Desktop subtle top bar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-3 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/40 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">VectorSpace Studio</span>
            <span>/</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {activeItem.label}
            </span>
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            BTech CS • Module 2: Vector Spaces, Basis &amp; Dimension
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={activePage} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
