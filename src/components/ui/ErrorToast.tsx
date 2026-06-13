import { useEffect } from 'react';
import { TriangleAlert, X } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';

export function ErrorToast() {
  const { error, clearError } = useWellness();

  useEffect(() => {
    if (error) {
      const t = setTimeout(clearError, 6000);
      return () => clearTimeout(t);
    }
  }, [error, clearError]);

  if (!error) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm fade-in-up" role="alert" aria-live="assertive">
      <div className="rounded-2xl p-4 border border-ember/30 bg-dusk shadow-xl">
        <div className="flex items-start gap-3">
          <TriangleAlert className="w-5 h-5 text-ember shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="text-ember font-medium text-sm mb-1">Couldn’t reach the AI</p>
            <p className="text-mist text-xs leading-relaxed">{error}</p>
            <p className="text-faint text-xs mt-1">Showing a demo reflection instead.</p>
          </div>
          <button
            onClick={clearError}
            aria-label="Dismiss error"
            className="grid place-items-center w-7 h-7 -mt-1 -mr-1 rounded-lg text-faint hover:text-cream hover:bg-white/5 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
