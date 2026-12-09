import { Link } from 'react-router'
import type { ProjectWithCounts } from '../lib/types'
import { remaining } from './projectQueries'

// Kort för ett projekt, med hur mycket som är kvar att köpa och att göra.
export default function ProjectCard({ project }: { project: ProjectWithCounts }) {
  const toBuy = remaining(project, 'shopping')
  const toDo = remaining(project, 'todo')

  return (
    <Link to={`/projekt/${project.id}`} className="card card-project">
      <span className="card-icon" aria-hidden="true">
        🔨
      </span>
      <span className="card-label">Projekt</span>
      <span className="card-title">{project.name}</span>
      <span className="card-counts">
        <span className="count count-shopping">🛒 {toBuy} kvar att köpa</span>
        <span className="count count-todo">✅ {toDo} kvar att göra</span>
      </span>
    </Link>
  )
}
