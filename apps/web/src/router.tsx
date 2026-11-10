import { createBrowserRouter } from "react-router-dom";
import { App } from "@/routes/App";
import { DashboardPage } from "./routes/dashboard";
import { ProjectsListPage } from "./routes/projects/ProjectsListPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "/projects", element: <ProjectsListPage /> },
    ],
  },
]);
