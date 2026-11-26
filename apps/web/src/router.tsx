import { createBrowserRouter } from "react-router-dom";
import { App } from "@/routes/App";
import { DashboardPage } from "./routes/dashboard";
import { ProjectsListPage } from "./routes/projects/ProjectsListPage";
import { ProjectPage } from "./routes/projects/ProjectPage";
import { NotFound } from "./routes/NotFound";
import { RouterErrorBoundary } from "@/components/errors/RouterErrorBoundary";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouterErrorBoundary />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "/projects", element: <ProjectsListPage /> },
      { path: "/projects/:project", element: <ProjectPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
