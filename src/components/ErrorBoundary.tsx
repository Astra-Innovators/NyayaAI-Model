import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : 'Unknown application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NyayaAI runtime error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-slate-800 shadow-2xl">
          <h1 className="text-2xl font-bold">NyayaAI could not load</h1>
          <p className="mt-3 text-slate-600">A runtime error occurred. Check the browser console for details.</p>
          <pre className="mt-5 overflow-auto rounded-xl bg-slate-100 p-4 text-sm">{this.state.message}</pre>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Reload</button>
        </div>
      </div>
    );
  }
}
