import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import type { Item, List } from '../lib/types'
import { useRealtime } from '../lib/useRealtime'
import Progress from './Progress'

// Sakerna i en lista. Används både för vanliga listor och för projektens listor,
// därför får komponenten hela listan som prop i stället för att hämta den själv.
export default function ItemList({ list }: { list: List }) {
  const [items, setItems] = useState<Item[] | null>(null) // null = laddar
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  // useCallback: samma funktion mellan renderingar så länge list.id är oförändrat.
  const fetchItems = useCallback(
    () => supabase.from('items').select('*').eq('list_id', list.id).order('created_at'),
    [list.id],
  )

  const apply = useCallback(({ data, error }: Awaited<ReturnType<typeof fetchItems>>) => {
    if (error) setError(errorMessage(error))
    else setItems(data as Item[])
  }, [])

  // Läser om från databasen, t.ex. om en ändring misslyckades.
  async function reload() {
    apply(await fetchItems())
  }

  useEffect(() => {
    fetchItems().then(apply)
  }, [fetchItems, apply])

  // Någon annan lägger till eller bockar av: läs om listan.
  useRealtime('items', `list_id=eq.${list.id}`, reload)

  async function addItem(e: FormEvent) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return

    setText('') // töm fältet direkt så att man kan skriva nästa sak
    const { data, error } = await supabase
      .from('items')
      .insert({ list_id: list.id, household_id: list.household_id, text: trimmed })
      .select()
      .single()

    if (error) {
      setError(errorMessage(error))
      setText(trimmed) // ge tillbaka texten så att den inte går förlorad
    } else {
      setItems((prev) => [...(prev ?? []), data as Item])
    }
  }

  // "Optimistisk uppdatering": vi ändrar på skärmen direkt och sparar sedan.
  // Det känns snabbt, och om sparandet misslyckas läser vi om listan.
  async function toggle(item: Item) {
    setItems((prev) => prev!.map((i) => (i.id === item.id ? { ...i, is_done: !i.is_done } : i)))
    const { error } = await supabase.from('items').update({ is_done: !item.is_done }).eq('id', item.id)
    if (error) {
      setError(errorMessage(error))
      reload()
    }
  }

  async function remove(item: Item) {
    setItems((prev) => prev!.filter((i) => i.id !== item.id))
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) {
      setError(errorMessage(error))
      reload()
    }
  }

  async function clearDone() {
    if (!window.confirm('Ta bort alla avbockade saker?')) return

    setItems((prev) => prev!.filter((i) => !i.is_done))
    const { error } = await supabase.from('items').delete().eq('list_id', list.id).eq('is_done', true)
    if (error) {
      setError(errorMessage(error))
      reload()
    }
  }

  if (items === null && !error) return <p className="placeholder">Laddar...</p>

  // Saker kvar att göra överst, avbockade längst ner.
  const open = (items ?? []).filter((i) => !i.is_done)
  const done = (items ?? []).filter((i) => i.is_done)

  const placeholder = list.type === 'shopping' ? 'Vad behöver vi köpa?' : 'Vad behöver göras?'

  return (
    <div className={`item-list item-list-${list.type}`}>
      {(items ?? []).length > 0 && (
        <div className="item-list-progress">
          {list.type === 'shopping' ? 'Handlat' : 'Klart'}
          <Progress done={done.length} total={done.length + open.length} />
        </div>
      )}

      <form className="add-item" onSubmit={addItem}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={200}
          enterKeyHint="enter"
        />
        <button type="submit" className="add-button" aria-label="Lägg till">
          +
        </button>
      </form>

      {error && <p className="message message-error">{error}</p>}

      {open.length === 0 && done.length === 0 && (
        <p className="placeholder">Listan är tom. Skriv något ovanför och tryck på +.</p>
      )}
      {open.length === 0 && done.length > 0 && <p className="placeholder">Allt är klart! 🎉</p>}

      <ul className="items">
        {[...open, ...done].map((item) => (
          <li key={item.id} className={`item${item.is_done ? ' done' : ''}`}>
            {/* Hela raden är klickbar för att bocka av: lätt att träffa med tummen. */}
            <button
              type="button"
              role="checkbox"
              aria-checked={item.is_done}
              className="item-toggle"
              onClick={() => toggle(item)}
            >
              <span className="checkbox" aria-hidden="true">
                {item.is_done ? '✓' : ''}
              </span>
              <span className="item-text">{item.text}</span>
            </button>
            <button
              type="button"
              className="item-delete"
              aria-label={`Ta bort ${item.text}`}
              onClick={() => remove(item)}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      {done.length > 0 && (
        <button type="button" className="button button-secondary clear-done" onClick={clearDone}>
          Rensa avbockade ({done.length})
        </button>
      )}
    </div>
  )
}
