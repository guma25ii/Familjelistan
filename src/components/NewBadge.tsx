// Liten pulserande prick med texten "Nytt" på ett kort.
export default function NewBadge() {
  return (
    <span className="new-badge">
      <span className="new-dot" aria-hidden="true" />
      Nytt
    </span>
  )
}
