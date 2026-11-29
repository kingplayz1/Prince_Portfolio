import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    // Log privately to internal telemetry/console without third-party leak
    console.error('[SYSTEM CORE EXCEPTION]:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08080a] text-neutral-100 flex items-center justify-center p-6 font-mono">
          <div className="max-w-xl w-full bg-[#101017] border border-[#ef4444]/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ef4444] via-[#f59e0b] to-[#818cf8]" />
            
            <div className="flex items-center gap-3 mb-4">
              <span className="w-3 h-3 rounded-full bg-[#ef4444] animate-ping" />
              <span className="text-xs uppercase tracking-wider text-[#ef4444] font-bold">
                SYSTEM CORE INTERRUPTION
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold text-white mb-2">
              Exception Caught in Memory Matrix
            </h1>
            <p className="text-sm text-neutral-400 mb-6 font-sans">
              An unexpected runtime error occurred. State has been isolated to protect local memory and prevent data desynchronization.
            </p>

            <div className="bg-[#08080a] p-4 rounded-xl border border-white/[0.08] mb-6 text-xs text-[#ef4444] overflow-x-auto">
              <code>{this.state.error?.toString() || 'Unknown Kernel Exception'}</code>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <span className="text-xs text-neutral-500 font-mono">CODE: SYS_FAULT_500</span>
              <button
                type="button"
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-[#818cf8] hover:bg-white text-black font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">restart_alt</span>
                <span>REINITIALIZE RUNTIME</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
