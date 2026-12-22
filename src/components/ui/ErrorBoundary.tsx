import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by fallback UI.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-[#1A0B1F] px-6 text-center text-[#FFF5F8]">
          <h1 className="font-display text-3xl">Kutilmagan xatolik yuz berdi</h1>
          <p className="mt-3 max-w-sm text-sm text-[#DCC7D4]">
            Sahifani yangilab ko‘ring. Muammo takrorlansa, birozdan keyin qaytib kiring.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] cursor-pointer rounded-2xl bg-[#FF4D8D] px-6 text-sm font-extrabold text-[#1A0B1F]"
          >
            Sahifani yangilash
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
