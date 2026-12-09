import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="center-page">
      <h1>Hoppsan!</h1>
      <p>Sidan finns inte.</p>
      <Link to="/" className="button">
        Till startsidan
      </Link>
    </div>
  )
}
