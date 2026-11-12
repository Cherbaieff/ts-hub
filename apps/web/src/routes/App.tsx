import { MainSidebar } from "@/components/layout/MainSidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Outlet } from "react-router-dom";
import { AppErrorBoundary } from "@/components/errors/AppErrorBoundary";
import { RouteErrorFallback } from "@/components/errors/RouteErrorFallback";

export function App() {
  return (
    <SidebarProvider>
      <MainSidebar />

      <SidebarInset>
        <main className="flex-1 px-4 py-6">
          <AppErrorBoundary FallbackComponent={RouteErrorFallback}>
            <Outlet />
          </AppErrorBoundary>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
