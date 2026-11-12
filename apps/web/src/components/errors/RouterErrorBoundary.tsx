import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { NotFound } from "@/routes/NotFound";
import { RootErrorFallback } from "./RootErrorFallback";

export function RouterErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound />;
  }

  return <RootErrorFallback />;
}
