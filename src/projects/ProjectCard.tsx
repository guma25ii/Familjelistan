import { Link } from 'react-router'
import type { ProjectWithCounts } from '../lib/types'
import { remaining } from './projectQueries'
import { hasNews } from '../lib/seen'
import NewBadge from '../components/NewBadge'

// Kort för ett projekt, med hur mycket som är kvar att köpa och att göra.
// Med myId visas "Nytt" om någon annan har lagt till något sedan sist.
export default function ProjectCard({ project, myId }: { project: ProjectWithCounts; myId?: string }) {
  const items = project.lists.flatMap((l) => l.items)
  const isNew = myId !== undefined && hasNews(project.id, [project, ...items], myId)

  const toBuy = remaining(project, 'shopping')
  const toDo = remaining(project, 'todo')

  return (
    <Link to={`/projekt/${project.id}`} className="card card-project">
      <span className="card-icon" aria-hidden="true">
        🔨
      </span>
      <span className="card-label">
        Projekt
        {isNew && <NewBadge />}
      </span>
      <span className="card-title">{project.name}</span>
      <span className="card-counts">
        <span className="count count-shopping">🛒 {toBuy} kvar att köpa</span>
        <span className="count count-todo">✅ {toDo} kvar att göra</span>
      </span>
    </Link>
  )
}
