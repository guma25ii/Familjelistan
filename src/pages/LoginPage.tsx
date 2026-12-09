import { Link } from 'react-router'

// Inloggningssidan. Formuläret byggs i steg 2 när Supabase är på plats.
export default function LoginPage() {
  return (
    <div className="center-page">
      <h1>Familjelistan</h1>
      <p className="placeholder">Här kommer inloggningen.</p>
      <Link to="/" className="button">
        Till startsidan
      </Link>
    </div>
  )
}
