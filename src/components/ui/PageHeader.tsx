import { Sunrise } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { cn } from '../../lib/utils';

export function PageHeader() {
  const { toggleApiModal, apiKey, useDemo, entries } = useWellness();
  const live = apiKey && !useDemo;

  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-white/8 bg-dusk/70 backdrop-blur-xl px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl dawn-fill flex items-center justify-center">
            <Sunrise className="w-4 h-4 text-night" strokeWidth={2.4} />
          </div>
          <span className="font-display text-cream font-semibold text-base">First Light</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">{entries.length} entries</span>
          <button
            onClick={() => toggleApiModal(true)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium',
              live ? 'bg-jade/8 border-jade/20 text-jade' : 'bg-marigold/8 border-marigold/20 text-marigold'
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', live ? 'bg-jade' : 'bg-marigold animate-pulse')} />
            {live ? 'Live' : 'Demo'}
          </button>
        </div>
      </div>
    </header>
  );
}
