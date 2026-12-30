import React from 'react';
import { MimiMascot } from './mimi/MimiMascot';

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
      message: error.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    // Log only non-sensitive metadata
    console.error('Moodly UI ErrorBoundary caught error:', error.name);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6">
          <div className="moodly-card max-w-md w-full p-8 text-center flex flex-col items-center gap-4">
            <MimiMascot mood="worried" size="md" />
            <h2 className="text-xl font-bold text-[#4E3775]">
              حصل خطأ بسيط — Something went wrong
            </h2>
            <p className="text-sm text-[#6C5B80] leading-relaxed">
              تقدر تعيد تحميل الصفحة وهنرجع كل حاجة زي ما كانت.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#7A58BD] text-white text-sm font-medium hover:bg-[#6A49AC] transition-colors cursor-pointer"
            >
              Reload / إعادة التحميل
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
