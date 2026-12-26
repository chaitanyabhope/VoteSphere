import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Log diagnostics only to browser console in development
    if (import.meta.env.DEV) {
      console.error('VoteSphere ErrorBoundary caught error:', error, info);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-[#F4F6FB] dark:bg-[#0B1020] px-4 py-16">
          <div className="max-w-md w-full rounded-xl bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#25304B] p-8 text-center space-y-5">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC4545]/10 text-[#DC4545] dark:text-[#FCA5A5]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">
                Something went wrong
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                VoteSphere encountered an unexpected display error. Reload this view or return to
                the home page.
              </p>
              {this.state.message && (
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-words pt-1">
                  {this.state.message}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                onClick={this.handleReset}
                leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              >
                Try again
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = import.meta.env.BASE_URL || '/';
                }}
              >
                Go Home
              </Button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
