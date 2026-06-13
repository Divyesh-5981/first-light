import { WellnessProvider, useWellness } from './context/WellnessContext';
import type { AppView } from './types/wellness';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { PageHeader } from './components/ui/PageHeader';
import { Dashboard } from './components/dashboard/Dashboard';
import { CheckIn } from './components/checkin/CheckIn';
import { JournalView } from './components/journal/JournalView';
import { InsightsView } from './components/insights/InsightsView';
import { HistoryView } from './components/history/HistoryView';
import { ApiKeyModal } from './components/modals/ApiKeyModal';
import { ErrorToast } from './components/ui/ErrorToast';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { MindfulnessPanel } from './components/ui/MindfulnessPanel';

const VIEW_LABELS: Record<AppView, string> = {
  dashboard: 'Today',
  checkin: 'Daily check-in',
  journal: 'Reflection',
  insights: 'Patterns',
  history: 'History',
};

function CurrentView({ view }: { view: AppView }) {
  switch (view) {
    case 'dashboard': return <Dashboard />;
    case 'checkin': return <CheckIn />;
    case 'journal': return <JournalView />;
    case 'insights': return <InsightsView />;
    case 'history': return <HistoryView />;
  }
}

function AppContent() {
  const { currentView } = useWellness();

  return (
    <div className="bg-aurora min-h-screen">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <Sidebar />
      <PageHeader />

      {/* Announce view changes to screen readers without a visual change. */}
      <p className="sr-only" role="status" aria-live="polite">
        {VIEW_LABELS[currentView]}
      </p>

      <main id="main-content" tabIndex={-1} className="lg:pl-64 pb-28 lg:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-7 lg:py-12">
          <CurrentView view={currentView} />
        </div>
      </main>

      <MobileNav />
      <ApiKeyModal />
      <ErrorToast />
      <MindfulnessPanel />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <WellnessProvider>
        <AppContent />
      </WellnessProvider>
    </ErrorBoundary>
  );
}

export default App;
