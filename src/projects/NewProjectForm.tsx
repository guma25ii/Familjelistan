import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'

// Formulär för ett nytt projekt. Databasfunktionen create_project
// skapar projektet och dess två listor på en gång.
export default function NewProjectForm({ onCancel }: { onCancel: () => void }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)

    // rpc() returnerar det funktionen returnerar: här det nya projektets id.
    const { data, error } = await supabase.rpc('create_project', { p_name: name })

    if (error) {
      setError(errorMessage(error))
      setBusy(false)
    } else {
      navigate(`/projekt/${data}`)
    }
  }

  return (
    <form className="form panel" onSubmit={handleSubmit}>
      <h2>Nytt projekt</h2>
      <label className="field">
        Namn
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="t.ex. Måla altanen"
          maxLength={60}
          autoFocus
          required
        />
      </label>
      <p className="placeholder small">Projektet får automatiskt en inköpslista och en att göra-lista.</p>

      {error && <p className="message message-error">{error}</p>}

      <button type="submit" className="button button-project" disabled={busy}>
        Skapa projekt
      </button>
      <button type="button" className="link-button" onClick={onCancel}>
        Avbryt
      </button>
    </form>
  )
}
