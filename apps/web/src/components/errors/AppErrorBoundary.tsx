import type { ComponentType, ReactNode } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";

type AppErrorBoundaryProps = {
  children: ReactNode;
  FallbackComponent: ComponentType<FallbackProps>;
};

export function AppErrorBoundary({
  children,
  FallbackComponent,
}: AppErrorBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary onReset={reset} FallbackComponent={FallbackComponent}>
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
