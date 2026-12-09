import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import type { ProjectWithCounts } from '../lib/types'
import { fetchProjects } from '../projects/projectQueries'
import { useHousehold } from '../household/HouseholdContext'
import { useRealtime } from '../lib/useRealtime'

// Klara projekt, senast klara först. Kan öppnas eller återställas.
export default function ArchivePage() {
  const [projects, setProjects] = useState<ProjectWithCounts[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { household } = useHousehold()

  function load() {
    fetchProjects(true).then(({ data, error }) => {
      if (error) setError(errorMessage(error))
      else setProjects(data as ProjectWithCounts[])
    })
  }

  useEffect(load, [])
  useRealtime('projects', `household_id=eq.${household!.id}`, load)

  async function restore(id: string) {
    const { error } = await supabase.from('projects').update({ completed_at: null }).eq('id', id)
    if (error) setError(errorMessage(error))
    else setProjects((prev) => prev!.filter((p) => p.id !== id)) // försvinner från arkivet
  }

  return (
    <section className="section">
      <h2>Arkiv</h2>
      <p className="placeholder">Klara projekt. Återställ ett projekt för att flytta tillbaka det till startsidan.</p>

      {error && <p className="message message-error">{error}</p>}
      {projects === null && !error && <p className="placeholder">Laddar...</p>}
      {projects?.length === 0 && <p className="placeholder">Inga klara projekt än.</p>}

      <ul className="archive-list">
        {projects?.map((p) => (
          <li key={p.id} className="archive-item">
            <Link to={`/projekt/${p.id}`} className="archive-link">
              <span className="card-title">{p.name}</span>
              <span className="placeholder small">
                Klart {new Date(p.completed_at!).toLocaleDateString('sv-SE')}
              </span>
            </Link>
            <button type="button" className="button button-small" onClick={() => restore(p.id)}>
              Återställ
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
