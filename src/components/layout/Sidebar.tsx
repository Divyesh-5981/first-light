import { Sunrise, LayoutDashboard, PencilLine, BookHeart, ChartLine, CalendarRange } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import type { AppView } from '../../types/wellness';
import { cn } from '../../lib/utils';

const navItems: { view: AppView; icon: LucideIcon; label: string }[] = [
  { view: 'dashboard', icon: LayoutDashboard, label: 'Today' },
  { view: 'checkin', icon: PencilLine, label: 'Check-In' },
  { view: 'journal', icon: BookHeart, label: 'Reflection' },
  { view: 'insights', icon: ChartLine, label: 'Patterns' },
  { view: 'history', icon: CalendarRange, label: 'History' },
];

export function Sidebar() {
  const { currentView, setView, entries, toggleApiModal, apiKey, useDemo } = useWellness();
  const live = apiKey && !useDemo;
  const avgMood = entries.length
    ? Math.round(entries.reduce((sum, e) => sum + e.moodScore, 0) / entries.length)
    : 0;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-40 hidden lg:flex flex-col border-r border-white/8 bg-dusk/40 backdrop-blur-xl">
      <div className="h-full flex flex-col pt-8 pb-6 px-4">
        {/* Brand */}
        <div className="mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl dawn-fill flex items-center justify-center shadow-lg shadow-coral/25">
              <Sunrise className="w-5 h-5 text-night" strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-cream leading-none">First Light</h1>
              <p className="eyebrow mt-1.5">Wellness companion</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {navItems.map(item => {
            const active = currentView === item.view;
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                onClick={() => setView(item.view)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-marigold/12 text-marigold border border-marigold/25'
                    : 'text-mist hover:text-cream hover:bg-white/4 border border-transparent'
                )}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.3 : 1.9} />
                <span>{item.label}</span>
                {item.view === 'journal' && entries.some(e => e.isAnalyzing) ? (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-marigold animate-pulse" />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Quick stats */}
        {entries.length > 0 ? (
          <div className="mb-4 px-1">
            <div className="rounded-xl border border-white/7 bg-white/3 p-3">
              <p className="eyebrow mb-2.5">This journey</p>
              <div className="flex justify-between text-center">
                <div>
                  <p className="tnum text-base font-semibold text-cream">{entries.length}</p>
                  <p className="eyebrow text-[0.6rem] mt-0.5">Entries</p>
                </div>
                <div>
                  <p className="tnum text-base font-semibold text-coral">{entries.filter(e => e.aiAnalysis).length}</p>
                  <p className="eyebrow text-[0.6rem] mt-0.5">Read</p>
                </div>
                <div>
                  <p className="tnum text-base font-semibold text-jade">{avgMood}<span className="text-faint">/10</span></p>
                  <p className="eyebrow text-[0.6rem] mt-0.5">Mood</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* AI status */}
        <button
          onClick={() => toggleApiModal(true)}
          className={cn(
            'flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border transition-all',
            live
              ? 'bg-jade/8 text-jade border-jade/20 hover:bg-jade/14'
              : 'bg-marigold/8 text-marigold border-marigold/20 hover:bg-marigold/14'
          )}
        >
          <span className={cn('w-1.5 h-1.5 rounded-full', live ? 'bg-jade' : 'bg-marigold animate-pulse')} />
          {live ? 'Gemini connected' : 'Demo mode'}
        </button>
      </div>
    </aside>
  );
}
