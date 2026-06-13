import { WellnessProvider, useWellness } from './context/WellnessContext';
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
import { MindfulnessPanel } from './components/ui/MindfulnessPanel';

function AppContent() {
  const { currentView } = useWellness();

  return (
    <div className="bg-aurora min-h-screen">
      <Sidebar />
      <PageHeader />

      <main className="lg:pl-64 pb-28 lg:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-7 lg:py-12">
          {currentView === 'dashboard' ? <Dashboard /> : null}
          {currentView === 'checkin' ? <CheckIn /> : null}
          {currentView === 'journal' ? <JournalView /> : null}
          {currentView === 'insights' ? <InsightsView /> : null}
          {currentView === 'history' ? <HistoryView /> : null}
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
    <WellnessProvider>
      <AppContent />
    </WellnessProvider>
  );
}

export default App;
