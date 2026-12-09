import { Link, Outlet } from 'react-router'

// Gemensam ram för alla inloggade sidor: sidhuvud överst,
// och <Outlet /> visar den sida som matchar URL:en.
export default function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-title">
          Familjelistan
        </Link>
        <Link to="/arkiv" className="header-link">
          Arkiv
        </Link>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
