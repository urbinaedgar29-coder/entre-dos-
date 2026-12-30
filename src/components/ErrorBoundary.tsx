import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let friendly = 'Ocurrió un problema inesperado al cargar tu espacio.';
    if (error.message.includes('Quota exceeded')) {
      friendly = 'Se alcanzó el límite diario gratuito de la base de datos. Intenta mañana.';
    } else if (error.message.includes('permission') || error.message.includes('PERMISSION_DENIED')) {
      friendly = 'No tienes permiso para realizar esta acción en este espacio.';
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5F1] text-[#1F2925] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2DFD7] rounded-2xl p-8 space-y-4 text-center">
            <h1 className="font-display text-2xl font-medium">Hagamos una breve pausa</h1>
            <p className="text-sm text-[#5A6660] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors whitespace-nowrap"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
