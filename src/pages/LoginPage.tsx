import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { toSwedish } from '../auth/errorMessages'
import { useTheme } from '../lib/season'
import { supabase } from '../lib/supabase'

type Mode = 'login' | 'signup'

// En sida för både inloggning och nytt konto, med en knapp för att växla.
export default function LoginPage() {
  const { session } = useAuth()
  const theme = useTheme()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Redan inloggad? Då hör man hemma på startsidan.
  if (session) return <Navigate to="/" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault() // stoppa webbläsarens vanliga formulär-postning
    setError(null)
    setInfo(null)
    setBusy(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(toSwedish(error))
    } else {
      // Namnet sparas i användarens metadata och används senare,
      // t.ex. när admin ska godkänna nya medlemmar.
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name.trim() } },
      })
      if (error) setError(toSwedish(error))
      else if (!data.session) setInfo('Kontot är skapat! Kolla din e-post för att bekräfta det.')
    }

    // Lyckas inloggningen märker AuthProvider det och vi skickas vidare automatiskt.
    setBusy(false)
  }

  function switchMode() {
    setMode(mode === 'login' ? 'signup' : 'login')
    setError(null)
    setInfo(null)
  }

  const isSignup = mode === 'signup'

  return (
    <div className="center-page">
      <div className="login-logo" aria-hidden="true">
        {theme.logo}
      </div>
      <h1>Familjelistan</h1>
      <p className="placeholder">{isSignup ? 'Skapa ett nytt konto' : 'Logga in för att fortsätta'}</p>

      <form className="form" onSubmit={handleSubmit}>
        {isSignup && (
          <label className="field">
            Ditt namn
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="given-name"
              required
            />
          </label>
        )}

        <label className="field">
          E-post
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="field">
          Lösenord
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            minLength={6}
            required
          />
        </label>

        {error && <p className="message message-error">{error}</p>}
        {info && <p className="message message-info">{info}</p>}

        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Vänta...' : isSignup ? 'Skapa konto' : 'Logga in'}
        </button>
      </form>

      <button type="button" className="link-button" onClick={switchMode}>
        {isSignup ? 'Har du redan ett konto? Logga in' : 'Ny här? Skapa ett konto'}
      </button>
    </div>
  )
}
