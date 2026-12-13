import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected UI error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[Khaas.pk ErrorBoundary:${this.props.scope || 'app'}]`, error, info);
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  handleResetCartAndReload = () => {
    try {
      localStorage.removeItem('khaas_pk_cart_v4');
      localStorage.removeItem('khaas_pk_promo_v4');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto my-10 px-5 py-8 rounded-3xl bg-white border border-[#E7E0D0] text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#B42318]/10 text-[#B42318] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
            Something went wrong
          </h2>
          <p className="text-xs sm:text-sm text-[#4A524C]">
            We prevented a page crash while rendering this view. Your browsing session is safe.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRecover}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Try Again
            </button>
            <button
              type="button"
              onClick={this.handleResetCartAndReload}
              className="px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] text-xs font-semibold cursor-pointer"
            >
              Reset Local Bag &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
