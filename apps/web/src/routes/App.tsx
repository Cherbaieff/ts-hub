import { MainSidebar } from "@/components/layout/MainSidebar";
// import { Navigation } from "@/components/layout/Navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Outlet } from "react-router-dom";

export function App() {
  return (
    <SidebarProvider>
      <MainSidebar />

      <SidebarInset>
        {/* <header className="border-b">
          <Navigation />
        </header> */}

        {/* Add  */}

        <main className="flex-1 px-4 py-6 bg-card">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
