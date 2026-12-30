import React from 'react';
import {
  BarChart3,
  Clock,
  HeartHandshake,
  Home,
  Settings,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { AppRoute } from '../../types/moodly';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ route, onNavigate, children }) => {
  const { t, dir } = useLanguage();
  const { user, displayName, isDemoMode, setDemoMode, openAuthModal } = useAuth();

  const navItems: { id: AppRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-5 h-5" /> },
    { id: 'analyze', label: t.nav.analyze, icon: <Sparkles className="w-5 h-5" /> },
    { id: 'talk', label: t.nav.talk, icon: <HeartHandshake className="w-5 h-5" /> },
    { id: 'history', label: t.nav.history, icon: <Clock className="w-5 h-5" /> },
    { id: 'stats', label: t.nav.stats, icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const isNavActive = (id: AppRoute) =>
    route === id || (id === 'analyze' && route === 'results');

  return (
    <div dir={dir} className="min-h-dvh flex flex-col">
      {/* Desktop & Mobile Top Bar — strictly 3 zones */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#FFFBF7]/85 backdrop-blur-md border-b border-[#EADFF0]">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-bold text-xl tracking-tight text-[#5E4585] hover:text-[#7A58BD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 concise single-line desktop nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#5E4585] font-semibold' : 'text-[#6C5B80] hover:text-[#4E3775]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="block absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-[#D9578C]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-[#F1ECFB] text-[#4E3775] hover:bg-[#E6DCF8] transition-colors text-xs md:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer max-w-[160px]"
              >
                <UserCircle2 className="w-4 h-4 shrink-0" />
                <span className="truncate">{displayName || t.nav.profile}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#7A58BD] text-white hover:bg-[#6A49AC] transition-colors text-xs md:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Demo mode notice strip (only visible when explicitly active) */}
      {isDemoMode && !user && (
        <div className="bg-[#FDF0F5] border-b border-[#F2D2E1]">
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-2 flex items-center justify-between gap-4 text-xs md:text-sm text-[#7A3554]">
            <span>{t.home.demoBanner}</span>
            <button
              type="button"
              onClick={() => setDemoMode(false)}
              className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#5C243D]"
            >
              {t.home.exitDemo}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-9 pb-24 md:pb-12">
        {children}
      </main>

      {/* Subtle Desktop Footer */}
      <footer className="hidden md:block border-t border-[#EADFF0]/80 py-6 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4 text-xs text-[#6C5B80]">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#5E4585]">{t.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{t.tagline}</span>
            <span aria-hidden="true">·</span>
            <span>{t.common.disclaimerShort}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-1.5 text-[#5E4585] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{t.nav.settings}</span>
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb-zone ergonomic, compact height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-md border-t border-[#EADFF0] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {navItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] min-w-[44px] rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-[#7A58BD]' : 'text-[#7B6B8E]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-medium whitespace-nowrap leading-none truncate max-w-full px-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
