import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { isChristmas } from '../lib/season'
import Snow from './Snow'

// Gemensam ram för alla inloggade sidor: sidhuvud överst,
// och <Outlet /> visar den sida som matchar URL:en.
export default function Layout() {
  const { session } = useAuth()
  const name = session?.user.user_metadata.display_name as string | undefined

  return (
    <div className="app">
      {isChristmas && <Snow />}

      <header className="app-header">
        <Link to="/" className="app-title">
          <span className="app-logo" aria-hidden="true">
            {isChristmas ? '🎄' : '📝'}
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
      {isChristmas && <div className="garland" aria-hidden="true" />}

      {name && <p className="greeting">{isChristmas ? `God jul, ${name}! 🎅` : `Hej ${name}! 👋`}</p>}

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
