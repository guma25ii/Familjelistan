import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { listTypeLabel, type List, type Project } from '../lib/types'
import { useRealtime } from '../lib/useRealtime'
import { useMarkSeen } from '../lib/seen'
import ItemList from '../lists/ItemList'
import Celebration from '../projects/Celebration'

type ProjectWithLists = Project & { lists: List[] }

// Ett projekt med sin inköpslista och att göra-lista.
export default function ProjectPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()

  // undefined = laddar, null = finns inte
  const [project, setProject] = useState<ProjectWithLists | null | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const [newName, setNewName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [celebrating, setCelebrating] = useState(false)

  function load() {
    // Projektet och dess listor i ett anrop.
    supabase
      .from('projects')
      .select('*, lists(*)')
      .eq('id', projectId!)
      .maybeSingle()
      .then(({ data }) => setProject(data as ProjectWithLists | null))
  }

  useEffect(load, [projectId])

  // Tar bort "Nytt"-pricken för projektet på startsidan.
  useMarkSeen(projectId)

  // Namnbyte, klart/återställt eller borttaget av någon annan.
  useRealtime('projects', `id=eq.${projectId}`, load)

  // Uppdaterar projektet och lägger in det nya värdet i state.
  async function update(changes: Partial<Project>) {
    const { data, error } = await supabase
      .from('projects')
      .update(changes)
      .eq('id', projectId!)
      .select('*, lists(*)')
      .single()

    if (error) {
      setError(errorMessage(error))
      return false
    }
    setProject(data as ProjectWithLists)
    setError(null)
    return true
  }

  async function saveName(e: FormEvent) {
    e.preventDefault()
    if (await update({ name: newName.trim() })) setEditing(false)
  }

  async function complete() {
    if (await update({ completed_at: new Date().toISOString() })) {
      setCelebrating(true)
      setTimeout(() => navigate('/'), 2800) // låt festen pågå en stund
    }
  }

  async function restore() {
    await update({ completed_at: null })
  }

  async function deleteProject() {
    if (!window.confirm(`Ta bort projektet "${project!.name}"? Båda listorna och allt i dem försvinner.`)) return

    const { error } = await supabase.from('projects').delete().eq('id', projectId!)
    if (error) setError(errorMessage(error))
    else navigate('/')
  }

  if (project === undefined) return <p className="placeholder">Laddar...</p>

  if (project === null) {
    return (
      <section className="section">
        <h2>Projektet finns inte</h2>
        <p className="placeholder">Det kan ha tagits bort av någon annan i hushållet.</p>
        <Link to="/" className="button">
          Till startsidan
        </Link>
      </section>
    )
  }

  const isDone = project.completed_at !== null
  // Inköpslistan först, sedan att göra-listan.
  const lists = [...project.lists].sort((a, b) => (a.type === 'shopping' ? -1 : b.type === 'shopping' ? 1 : 0))

  return (
    <section className="section">
      {celebrating && <Celebration name={project.name} />}

      <Link to={isDone ? '/arkiv' : '/'} className="back-link">
        ← Tillbaka
      </Link>

      <span className="list-type-tag tag-project">Projekt</span>

      {editing ? (
        <form className="rename-form" onSubmit={saveName}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={60}
            aria-label="Nytt namn"
            autoFocus
            required
          />
          <button type="submit" className="button button-small">
            Spara
          </button>
          <button type="button" className="link-button" onClick={() => setEditing(false)}>
            Avbryt
          </button>
        </form>
      ) : (
        <h1 className="list-title">{project.name}</h1>
      )}

      {error && <p className="message message-error">{error}</p>}

      {isDone && (
        <div className="message message-done">
          <span>Det här projektet är klart och ligger i arkivet.</span>
          <button type="button" className="button button-small" onClick={restore}>
            Återställ
          </button>
        </div>
      )}

      {lists.map((list) => (
        <div key={list.id} className="project-list">
          <h2 className={`project-list-title tag-${list.type}`}>{listTypeLabel[list.type]}</h2>
          <ItemList list={list} />
        </div>
      ))}

      {!isDone && (
        <button type="button" className="button button-project complete-button" onClick={complete}>
          ✓ Markera projektet som klart
        </button>
      )}

      {!editing && (
        <div className="list-actions">
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setNewName(project.name)
              setEditing(true)
            }}
          >
            Byt namn
          </button>
          <button type="button" className="link-button danger" onClick={deleteProject}>
            Ta bort projekt
          </button>
        </div>
      )}
    </section>
  )
}
