import type { ReactNode } from 'react';
import { BookOpen, Handshake, Home, MessageCircleHeart, Timer } from 'lucide-react';
import type { AppView } from '../lib/types';

interface LayoutProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  unreadCount: number;
  hasActivePause: boolean;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'hoy', label: 'Hoy', icon: Home },
  { id: 'diario', label: 'Diario', icon: BookOpen },
  { id: 'pausa', label: 'Pausa', icon: Timer },
  { id: 'mensajes', label: 'Mensajes', icon: MessageCircleHeart },
  { id: 'acuerdos', label: 'Acuerdos', icon: Handshake },
];

export function Layout({
  activeView,
  onNavigate,
  unreadCount,
  hasActivePause,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#1F2925] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F5F1]/90 backdrop-blur-md border-b border-[#E2DFD7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('hoy')}
            className="font-display text-xl md:text-2xl font-medium tracking-tight text-[#1F2925] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Entre Dos
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5A6660]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-[#1F2925] border-[#48695B]'
                      : 'border-transparent hover:text-[#1F2925] hover:border-[#C9D8CE]'
                  }`}
                >
                  {item.label}
                  {item.id === 'mensajes' && unreadCount > 0 ? ` (${unreadCount})` : ''}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate(hasActivePause ? 'pausa' : 'diario')}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-[#48695B] text-white text-xs sm:text-sm font-medium hover:bg-[#3B584B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActivePause ? 'Ver pausa' : 'Escribir hoy'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar (combined top 48px + bottom 60px = 108px < 15% of 844px) */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2DFD7] pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors cursor-pointer ${
                  isActive ? 'text-[#48695B]' : 'text-[#7B8680]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
