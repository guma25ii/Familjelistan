import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'

// Gemensam ram för alla inloggade sidor: sidhuvud överst,
// och <Outlet /> visar den sida som matchar URL:en.
export default function Layout() {
  const { session } = useAuth()
  const name = session?.user.user_metadata.display_name as string | undefined

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-title">
          Familjelistan
        </Link>
        <nav className="header-nav">
          <Link to="/arkiv" className="header-link">
            Arkiv
          </Link>
          <Link to="/hushall" className="header-link">
            Hushåll
          </Link>
        </nav>
      </header>

      {name && <p className="greeting">Hej {name}!</p>}

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
