import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Произошла непредвиденная ошибка при отрисовке.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] Перехвачена ошибка рендера:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
    });
    this.props.onReset?.();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            padding: '16px',
            border: '1px solid #e53e3e',
            borderRadius: '8px',
            backgroundColor: '#fff5f5',
            color: '#742a2a',
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {this.props.fallbackTitle ?? 'Что-то пошло не так в интерфейсе'}
          </h3>
          <p style={{ marginBottom: '12px' }}>{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReset}
            style={{ padding: '6px 12px', cursor: 'pointer' }}
          >
            Сбросить и вернуться к работе
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export function BuggyTrigger({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Тестовая ошибка рендера, вызванная кнопкой-триггером!');
  }

  return null;
}
