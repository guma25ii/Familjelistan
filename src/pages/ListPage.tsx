import { useParams } from 'react-router'

// En enskild lista. useParams läser ut :listId ur URL:en.
export default function ListPage() {
  const { listId } = useParams()

  return (
    <section className="section">
      <h2>Lista</h2>
      <p className="placeholder">Här visas listan med id: {listId}</p>
    </section>
  )
}
