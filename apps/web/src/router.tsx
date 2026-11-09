import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/routes/root-layout'
import { HomePage } from '@/routes/home'
import { ProjectsListPage } from '@/routes/projects/projects-list-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'projects', element: <ProjectsListPage /> },
    ],
  },
])
