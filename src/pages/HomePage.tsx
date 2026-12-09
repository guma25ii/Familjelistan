import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import NewListForm from '../lists/NewListForm'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { listTypeLabel, type List } from '../lib/types'

// Startsidan: vanliga listor och projekt som två sektioner med kort.
export default function HomePage() {
  const [lists, setLists] = useState<List[] | null>(null) // null = laddar
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    // Bara vanliga listor, alltså de som inte hör till ett projekt.
    // RLS ser till att vi bara får vårt eget hushålls listor.
    supabase
      .from('lists')
      .select('*')
      .is('project_id', null)
      .order('created_at')
      .then(({ data, error }) => {
        if (error) setError(errorMessage(error))
        else setLists(data as List[])
      })
  }, [])

  return (
    <>
      <section className="section">
        <div className="section-header">
          <h2>Listor</h2>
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
              <span className="card-label">{listTypeLabel[list.type]}</span>
              <span className="card-title">{list.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Projekt</h2>
        <p className="placeholder">Projekt kommer i ett senare steg.</p>
      </section>
    </>
  )
}
