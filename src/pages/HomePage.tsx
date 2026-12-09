import { Link } from 'react-router'

// Startsidan. Korten är tillfälliga exempel tills vi hämtar
// riktiga listor och projekt från databasen.
export default function HomePage() {
  return (
    <>
      <section className="section">
        <h2>Listor</h2>
        <div className="card-grid">
          <Link to="/lista/exempel-1" className="card card-shopping">
            <span className="card-label">Inköpslista</span>
            <span className="card-title">Veckohandling</span>
          </Link>
          <Link to="/lista/exempel-2" className="card card-todo">
            <span className="card-label">Att göra</span>
            <span className="card-title">Städning</span>
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Projekt</h2>
        <div className="card-grid">
          <Link to="/projekt/exempel-1" className="card card-project">
            <span className="card-label">Projekt</span>
            <span className="card-title">Måla altanen</span>
          </Link>
        </div>
      </section>
    </>
  )
}
