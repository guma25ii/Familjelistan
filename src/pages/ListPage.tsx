import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ItemList from '../lists/ItemList'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import IconPicker from '../lists/IconPicker'
import { listIcon, listTypeLabel, type List } from '../lib/types'
import { useRealtime } from '../lib/useRealtime'
import { useMarkSeen } from '../lib/seen'

// En enskild vanlig lista med sina saker.
export default function ListPage() {
  const { listId } = useParams()
  const navigate = useNavigate()

  // undefined = laddar, null = finns inte
  const [list, setList] = useState<List | null | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('')
  const [error, setError] = useState<string | null>(null)

  function load() {
    supabase
      .from('lists')
      .select('*')
      .eq('id', listId!)
      .maybeSingle()
      .then(({ data }) => setList(data as List | null))
  }

  useEffect(load, [listId])

  // Tar bort "Nytt"-pricken för listan på startsidan.
  useMarkSeen(listId)

  // Byter någon namn på listan eller tar bort den syns det direkt.
  useRealtime('lists', `id=eq.${listId}`, load)

  function startEditing() {
    setNewName(list!.name)
    setNewIcon(listIcon(list!))
    setEditing(true)
  }

  async function saveName(e: FormEvent) {
    e.preventDefault()
    const { data, error } = await supabase
      .from('lists')
      .update({ name: newName.trim(), icon: newIcon })
      .eq('id', listId!)
      .select()
      .single()

    if (error) {
      setError(errorMessage(error))
    } else {
      setList(data as List)
      setEditing(false)
      setError(null)
    }
  }

  // Gör en privat lista synlig för alla. Går inte att ångra
  // (databasen tillåter inte att en delad lista blir privat igen).
  async function share() {
    if (!window.confirm('Dela listan med hela hushållet? Den kan inte bli privat igen.')) return

    const { data, error } = await supabase
      .from('lists')
      .update({ owner_id: null })
      .eq('id', listId!)
      .select()
      .single()

    if (error) setError(errorMessage(error))
    else setList(data as List)
  }

  async function deleteList() {
    if (!window.confirm(`Ta bort "${list!.name}"? Allt i listan försvinner.`)) return

    const { error } = await supabase.from('lists').delete().eq('id', listId!)
    if (error) setError(errorMessage(error))
    else navigate('/')
  }

  if (list === undefined) return <p className="placeholder">Laddar...</p>

  if (list === null) {
    return (
      <section className="section">
        <h2>Listan finns inte</h2>
        <p className="placeholder">Den kan ha tagits bort av någon annan i hushållet.</p>
        <Link to="/" className="button">
          Till startsidan
        </Link>
      </section>
    )
  }

  return (
    <section className="section">
      <Link to="/" className="back-link">
        ← Tillbaka
      </Link>

      <span className={`list-type-tag tag-${list.type}`}>{listTypeLabel[list.type]}</span>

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
          <IconPicker value={newIcon} onChange={setNewIcon} />
          <button type="submit" className="button button-small">
            Spara
          </button>
          <button type="button" className="link-button" onClick={() => setEditing(false)}>
            Avbryt
          </button>
        </form>
      ) : (
        <h1 className="list-title">
          <span aria-hidden="true">{listIcon(list)}</span> {list.name}
        </h1>
      )}

      {error && <p className="message message-error">{error}</p>}

      {list.owner_id && (
        <div className="message message-private">
          <span>🔒 Privat lista. Bara du kan se den.</span>
          <button type="button" className="link-button" onClick={share}>
            Dela med hushållet
          </button>
        </div>
      )}

      <ItemList list={list} />

      {!editing && (
        <div className="list-actions">
          <button type="button" className="link-button" onClick={startEditing}>
            Byt namn eller ikon
          </button>
          <button type="button" className="link-button danger" onClick={deleteList}>
            Ta bort lista
          </button>
        </div>
      )}
    </section>
  )
}
