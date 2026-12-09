import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useHousehold } from '../household/HouseholdContext'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { listTypeIcon, listTypeLabel, type ListType } from '../lib/types'
import IconPicker from './IconPicker'

// Formulär för en ny lista. Visas när man trycker på "+ Ny lista".
export default function NewListForm({ onCancel }: { onCancel: () => void }) {
  const { household, membership } = useHousehold()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [type, setType] = useState<ListType>('shopping')
  const [isPrivate, setIsPrivate] = useState(false)
  const [icon, setIcon] = useState<string | null>(null) // null = typens standardikon
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)

    // .select().single() gör att vi får tillbaka den nya raden, med id.
    const { data, error } = await supabase
      .from('lists')
      .insert({
        household_id: household!.id,
        name: name.trim(),
        type,
        owner_id: isPrivate ? membership!.user_id : null, // privat = jag äger den
        icon,
      })
      .select()
      .single()

    if (error) {
      setError(errorMessage(error))
      setBusy(false)
    } else {
      navigate(`/lista/${data.id}`) // gå direkt till den nya listan
    }
  }

  return (
    <form className="form panel" onSubmit={handleSubmit}>
      <h2>Ny lista</h2>

      <label className="field">
        Namn
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === 'shopping' ? 't.ex. Veckohandling' : 't.ex. Städning'}
          maxLength={60}
          autoFocus
          required
        />
      </label>

      {/* Två stora knappar i stället för en rullgardin: lättare att träffa på mobilen. */}
      <div className="type-picker" role="radiogroup" aria-label="Typ av lista">
        {(['shopping', 'todo'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            className={`type-option type-${t}${type === t ? ' selected' : ''}`}
            onClick={() => setType(t)}
          >
            {listTypeLabel[t]}
          </button>
        ))}
      </div>

      <div className="field">
        Ikon
        <IconPicker value={icon ?? listTypeIcon[type]} onChange={setIcon} />
      </div>

      <label className="private-toggle">
        <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
        <span>
          🔒 Bara för mig
          <small>Ingen annan i hushållet kan se listan. Bra för t.ex. presenter!</small>
        </span>
      </label>

      {error && <p className="message message-error">{error}</p>}

      <button type="submit" className="button" disabled={busy}>
        Skapa lista
      </button>
      <button type="button" className="link-button" onClick={onCancel}>
        Avbryt
      </button>
    </form>
  )
}
