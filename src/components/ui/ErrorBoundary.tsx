import { Component, type ErrorInfo, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Catches render-time errors anywhere below it so a single failing component
 * never takes down the whole app — the user keeps a calm, recoverable surface.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Surface to the console for debugging; no PII is logged.
    console.error('Unexpected error rendering the app:', error, info.componentStack);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="min-h-screen bg-aurora flex flex-col items-center justify-center text-center px-6"
      >
        <div className="w-14 h-14 rounded-2xl bg-ember/12 border border-ember/25 flex items-center justify-center mb-5">
          <TriangleAlert className="w-7 h-7 text-ember" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-cream mb-2">Something went quiet</h1>
        <p className="text-mist text-sm mb-6 max-w-sm leading-relaxed">
          The app hit an unexpected snag. Your entries are safe on this device — a refresh
          usually sets things right.
        </p>
        <button
          onClick={this.handleReload}
          className="px-6 py-3 dawn-fill rounded-xl font-semibold text-night hover:brightness-105 transition-all shadow-lg shadow-coral/25"
        >
          Reload the page
        </button>
      </div>
    );
  }
}
