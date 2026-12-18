import React from 'react';

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  public constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error): void {
    // Keep this minimal; backend and browser telemetry should collect details.

    console.error('Unhandled UI error', error);
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh items-center justify-center p-6 text-sm text-muted-foreground">
          Something went wrong. Please refresh the page.
        </div>
      );
    }
    return this.props.children;
  }
}
