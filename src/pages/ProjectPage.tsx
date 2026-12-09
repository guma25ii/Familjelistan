import { useParams } from 'react-router'

// Ett projekt med sin inköpslista och att göra-lista.
export default function ProjectPage() {
  const { projectId } = useParams()

  return (
    <section className="section">
      <h2>Projekt</h2>
      <p className="placeholder">Här visas projektet med id: {projectId}</p>
    </section>
  )
}
