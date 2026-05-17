import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import ErrorBoundary from './ErrorBoundary';
import CrashTest from './CrashTest';
import ErrorButton from './ErrorButton';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  describe('Error Catching Tests', () => {
    it('renders children when there is no error', () => {
      render(
        <ErrorBoundary>
          <div>Safe content</div>
        </ErrorBoundary>
      );

      expect(screen.getByText('Safe content')).toBeInTheDocument();
    });

    it('catches errors from child components and displays fallback UI', () => {
      render(
        <ErrorBoundary>
          <CrashTest shouldCrash={true} />
        </ErrorBoundary>
      );

      expect(screen.getByText('An application crashed.')).toBeInTheDocument();
      expect(screen.getByText('Please, try again.')).toBeInTheDocument();
    });

    it('does not display fallback UI when no error occurs', () => {
      render(
        <ErrorBoundary>
          <CrashTest shouldCrash={false} />
        </ErrorBoundary>
      );

      expect(
        screen.queryByText('An application crashed.')
      ).not.toBeInTheDocument();
    });

    it('logs error to console when error is caught', () => {
      render(
        <ErrorBoundary>
          <CrashTest shouldCrash={true} />
        </ErrorBoundary>
      );

      expect(console.error).toHaveBeenCalledWith(
        'ErrorBoundary caught an error:',
        expect.any(Error)
      );
    });
  });
});

describe('ErrorButton', () => {
  it('renders the error button', () => {
    render(<ErrorButton onClickError={() => {}} />);
    expect(
      screen.getByRole('button', { name: /test error/i })
    ).toBeInTheDocument();
  });

  it('calls onClickError when button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnClickError = vi.fn();
    render(<ErrorButton onClickError={mockOnClickError} />);
    await user.click(screen.getByRole('button', { name: /test error/i }));
    expect(mockOnClickError).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorBoundary + ErrorButton integration (via App behavior)', () => {
  it('triggers error boundary fallback when error button is clicked', async () => {
    const user = userEvent.setup();
    const TestApp = () => {
      const [shouldCrash, setShouldCrash] = React.useState(false);
      return (
        <>
          <ErrorBoundary key={shouldCrash ? 'error' : 'ok'}>
            <CrashTest shouldCrash={shouldCrash} />
          </ErrorBoundary>
          <ErrorButton onClickError={() => setShouldCrash(true)} />
        </>
      );
    };

    render(<TestApp />);
    expect(
      screen.queryByText('An application crashed.')
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /test error/i }));
    expect(screen.getByText('An application crashed.')).toBeInTheDocument();
    expect(screen.getByText('Please, try again.')).toBeInTheDocument();
  });
});
