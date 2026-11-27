import { createBrowserRouter, Navigate } from "react-router-dom";
import { App } from "@/routes/App";
import { DashboardPage } from "./routes/dashboard";
import { ProjectsListPage } from "./routes/projects/ProjectsListPage";
import { ProjectLayout } from "./routes/projects/ProjectLayout";
import { ProjectTranslationsTab } from "./routes/projects/ProjectLayout/components/ProjectTranslationsTab";
import { ProjectFilesTab } from "./routes/projects/ProjectLayout/components/ProjectFilesTab";
import { NotFound } from "./routes/NotFound";
import { RouterErrorBoundary } from "@/components/errors/RouterErrorBoundary";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouterErrorBoundary />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: "projects",
        children: [
          { index: true, element: <ProjectsListPage /> },
          {
            path: ":project",
            element: <ProjectLayout />,
            children: [
              { index: true, element: <Navigate to="translations" replace /> },
              { path: "translations", element: <ProjectTranslationsTab /> },
              { path: "files", element: <ProjectFilesTab /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
