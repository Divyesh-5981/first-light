import { LayoutDashboard, PencilLine, BookHeart, ChartLine, CalendarRange } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import type { AppView } from '../../types/wellness';
import { cn } from '../../lib/utils';

const navItems: { view: AppView; icon: LucideIcon; label: string }[] = [
  { view: 'dashboard', icon: LayoutDashboard, label: 'Today' },
  { view: 'checkin', icon: PencilLine, label: 'Check-In' },
  { view: 'journal', icon: BookHeart, label: 'Reflect' },
  { view: 'insights', icon: ChartLine, label: 'Patterns' },
  { view: 'history', icon: CalendarRange, label: 'History' },
];

export function MobileNav() {
  const { currentView, setView } = useWellness();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/8 bg-dusk/80 backdrop-blur-xl">
      <div className="flex justify-around px-2 py-2">
        {navItems.map(item => {
          const active = currentView === item.view;
          const Icon = item.icon;
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-all',
                active ? 'text-marigold' : 'text-faint'
              )}
            >
              <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.3 : 1.9} />
              <span className={cn('text-[0.65rem] font-medium', active && 'text-marigold')}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
