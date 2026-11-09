import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function HomePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome to Language Hub</h1>
      <p className="text-muted-foreground">
        Manage translation projects and keep your localization files in sync.
      </p>
      <Button render={<Link to="/projects" />}>View projects</Button>
    </div>
  )
}
