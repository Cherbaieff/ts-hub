import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppErrorBoundary } from "@/components/errors/AppErrorBoundary";
import { RootErrorFallback } from "@/components/errors/RootErrorFallback";
import { queryClient } from "@/lib/query-client";
import { router } from "@/router";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppErrorBoundary FallbackComponent={RootErrorFallback}>
        <RouterProvider router={router} />
      </AppErrorBoundary>
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  </StrictMode>,
);
