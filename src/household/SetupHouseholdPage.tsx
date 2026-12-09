import { useState, type FormEvent } from 'react'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { useHousehold } from './HouseholdContext'

// Visas för den som är inloggad men inte med i något hushåll.
export default function SetupHouseholdPage() {
  const { reload } = useHousehold()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Gemensam hantering för båda formulären: anropa en databasfunktion
  // och läs om hushållet om det gick bra.
  async function run(fn: 'create_household' | 'join_household', args: Record<string, string>) {
    setError(null)
    setBusy(true)
    const { error } = await supabase.rpc(fn, args)
    if (error) {
      setError(errorMessage(error))
      setBusy(false)
    } else {
      await reload() // HouseholdGate visar då rätt sida automatiskt
    }
  }

  function handleCreate(e: FormEvent) {
    e.preventDefault()
    run('create_household', { p_name: name })
  }

  function handleJoin(e: FormEvent) {
    e.preventDefault()
    run('join_household', { p_code: code })
  }

  return (
    <div className="center-page">
      <h1>Välkommen!</h1>
      <p className="placeholder">Skapa ett hushåll, eller gå med i din familjs med en kod.</p>

      {error && <p className="message message-error">{error}</p>}

      <form className="form panel" onSubmit={handleCreate}>
        <h2>Skapa ett hushåll</h2>
        <label className="field">
          Namn på hushållet
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="t.ex. Familjen Andersson"
            maxLength={60}
            required
          />
        </label>
        <button type="submit" className="button" disabled={busy}>
          Skapa hushåll
        </button>
      </form>

      <p className="placeholder">eller</p>

      <form className="form panel" onSubmit={handleJoin}>
        <h2>Gå med i ett hushåll</h2>
        <label className="field">
          Inbjudningskod
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="K7P2QX"
            className="code-input"
            maxLength={6}
            autoCapitalize="characters"
            autoComplete="off"
            required
          />
        </label>
        <button type="submit" className="button" disabled={busy}>
          Gå med
        </button>
      </form>
    </div>
  )
}
