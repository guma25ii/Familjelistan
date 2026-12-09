import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import NewListForm from '../lists/NewListForm'
import Progress from '../lists/Progress'
import NewProjectForm from '../projects/NewProjectForm'
import ProjectCard from '../projects/ProjectCard'
import { fetchProjects } from '../projects/projectQueries'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { listIcon, listTypeLabel, type ItemSummary, type List, type ProjectWithCounts } from '../lib/types'
import { useHousehold } from '../household/HouseholdContext'
import { useRealtime } from '../lib/useRealtime'
import { hasNews } from '../lib/seen'
import { useAuth } from '../auth/AuthContext'
import NewBadge from '../components/NewBadge'

// En lista med sakernas status, för att kunna räkna t.ex. "12/14"
// och se om någon annan har lagt till något nytt.
type ListWithItems = List & { items: ItemSummary[] }

// Startsidan: vanliga listor och projekt som två sektioner med kort.
export default function HomePage() {
  const [lists, setLists] = useState<ListWithItems[] | null>(null) // null = laddar
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [projects, setProjects] = useState<ProjectWithCounts[] | null>(null)
  const [showProjectForm, setShowProjectForm] = useState(false)

  const { household } = useHousehold()
  const myId = useAuth().session!.user.id

  // Hämtar listor och projekt. Körs vid start och vid varje ändring i realtid.
  function load() {
    // Bara vanliga listor, alltså de som inte hör till ett projekt.
    // RLS ser till att vi bara får vårt eget hushålls listor.
    // Sakerna följer med så att korten kan visa t.ex. "12/14" och "Nytt".
    supabase
      .from('lists')
      .select('*, items(is_done, created_at, created_by)')
      .is('project_id', null)
      .order('created_at')
      .then(({ data, error }) => {
        if (error) setError(errorMessage(error))
        else setLists(data as ListWithItems[])
      })

    // Aktiva projekt (inte arkiverade), med sina listor för att räkna saker.
    fetchProjects(false).then(({ data, error }) => {
      if (error) setError(errorMessage(error))
      else setProjects(data as ProjectWithCounts[])
    })
  }

  useEffect(load, [])

  // Startsidan påverkas av ändringar i alla tre tabellerna
  // (sakerna behövs för räknarna på projektkorten).
  const filter = `household_id=eq.${household!.id}`
  useRealtime('lists', filter, load)
  useRealtime('projects', filter, load)
  useRealtime('items', filter, load)

  return (
    <>
      <section className="section">
        <div className="section-header">
          <h2>📋 Listor</h2>
          {!showForm && (
            <button type="button" className="button button-small" onClick={() => setShowForm(true)}>
              + Ny lista
            </button>
          )}
        </div>

        {showForm && <NewListForm onCancel={() => setShowForm(false)} />}
        {error && <p className="message message-error">{error}</p>}
        {lists === null && !error && <p className="placeholder">Laddar...</p>}
        {lists?.length === 0 && !showForm && (
          <p className="placeholder">Inga listor än. Tryck på "+ Ny lista" för att börja.</p>
        )}

        <div className="card-grid">
          {lists?.map((list) => (
            <Link key={list.id} to={`/lista/${list.id}`} className={`card card-${list.type}`}>
              <span className="card-icon" aria-hidden="true">
                {listIcon(list)}
              </span>
              <span className="card-label">
                {listTypeLabel[list.type]}
                {list.owner_id && <span className="private-badge">🔒 Privat</span>}
                {hasNews(list.id, [list, ...list.items], myId) && <NewBadge />}
              </span>
              <span className="card-title">{list.name}</span>
              <Progress done={list.items.filter((i) => i.is_done).length} total={list.items.length} />
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>🔨 Projekt</h2>
          {!showProjectForm && (
            <button
              type="button"
              className="button button-small button-project"
              onClick={() => setShowProjectForm(true)}
            >
              + Nytt projekt
            </button>
          )}
        </div>

        {showProjectForm && <NewProjectForm onCancel={() => setShowProjectForm(false)} />}
        {projects?.length === 0 && !showProjectForm && (
          <p className="placeholder">Inga projekt just nu. Ett projekt har både en inköpslista och en att göra-lista.</p>
        )}

        <div className="card-grid">
          {projects?.map((project) => (
            <ProjectCard key={project.id} project={project} myId={myId} />
          ))}
        </div>
      </section>
    </>
  )
}
