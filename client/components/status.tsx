import { Component, Suspense, type ReactNode } from 'react';
import { Button } from './button';

export const Loading = () => (
  <p role="status" className="grid min-h-[50vh] place-items-center text-muted">
    Loading
  </p>
);

type FailureProps = { children: ReactNode };
type FailureState = { message: string | null };

class FailureBoundary extends Component<FailureProps, FailureState> {
  state: FailureState = { message: null };

  static getDerivedStateFromError = (error: unknown): FailureState => ({
    message: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
  });

  render() {
    if (this.state.message === null) return this.props.children;
    return (
      <div
        role="alert"
        className="page-width grid min-h-[50vh] place-content-center gap-5 text-center"
      >
        <p>{this.state.message}</p>
        <Button onClick={() => window.location.reload()}>Try again</Button>
      </div>
    );
  }
}

export const PageBoundary = ({ children }: { children: ReactNode }) => (
  <FailureBoundary>
    <Suspense fallback={<Loading />}>{children}</Suspense>
  </FailureBoundary>
);
