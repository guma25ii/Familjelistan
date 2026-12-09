import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../lib/season'
import SeasonDecor from './SeasonDecor'
import SeasonParticles from './SeasonParticles'

// Gemensam ram för alla inloggade sidor: sidhuvud överst,
// och <Outlet /> visar den sida som matchar URL:en.
export default function Layout() {
  const { session } = useAuth()
  const theme = useTheme()
  const name = session?.user.user_metadata.display_name as string | undefined

  return (
    <div className="app">
      <SeasonParticles key={theme.name} />

      <header className="app-header">
        <Link to="/" className="app-title">
          <span className="app-logo" aria-hidden="true">
            {theme.logo}
          </span>
          Familjelistan
        </Link>
        <nav className="header-nav">
          <Link to="/arkiv" className="nav-pill" aria-label="Arkiv">
            <span aria-hidden="true">📦</span>
            <span className="nav-text">Arkiv</span>
          </Link>
          <Link to="/hushall" className="nav-pill" aria-label="Hushåll">
            <span aria-hidden="true">🏠</span>
            <span className="nav-text">Hushåll</span>
          </Link>
        </nav>
      </header>
      {theme.name === 'jul' && <div className="garland" aria-hidden="true" />}
      <SeasonDecor theme={theme} />

      {name && <p className="greeting">{theme.greeting(name)}</p>}

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
