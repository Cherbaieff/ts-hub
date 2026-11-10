import { Link } from "react-router-dom";

export function Navigation() {
    return (
        <nav className="mx-auto flex h-14 max-w-8xl items-center gap-6 px-4">
            <Link to="/" className="font-semibold">
            Language Hub
          </Link>
          <Link to="/projects" className="text-sm text-muted-foreground hover:text-foreground">
            Projects
          </Link>
        </nav>
    )
}

