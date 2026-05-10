import { Component } from 'react';
import type { ReactNode } from 'react';
import type { ErrorInfo } from 'react';
import './ErrorBoundary.css';

type Props = {
  children: ReactNode; 
};

type State = {
  hasError: boolean;
};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error);
    console.error(errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div>An application crashed.</div>
          <div>Please, try again.</div>
        </div>
      );
    }
    return this.props.children;
  }
}