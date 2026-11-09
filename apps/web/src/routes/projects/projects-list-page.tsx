import { useProjectsControllerFindAll } from '@/api/generated/endpoints/projects/projects'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function ProjectsListPage() {
  const { data: projects, isLoading, isError } = useProjectsControllerFindAll()

  if (isLoading) {
    return <p className="text-muted-foreground">Loading projects…</p>
  }

  if (isError) {
    return <p className="text-destructive">Failed to load projects.</p>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Projects</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects?.length ? (
            projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.slug}</TableCell>
                <TableCell>{project.description ?? '—'}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No projects yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
