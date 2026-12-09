// Visar hur mycket som är avbockat, t.ex. "12/14", med en liten stapel.
type Props = {
  done: number
  total: number
}

export default function Progress({ done, total }: Props) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <span className="progress" aria-label={`${done} av ${total} avbockade`}>
      <span className="progress-text">
        {done}/{total}
      </span>
      <span className="progress-bar" aria-hidden="true">
        <span className="progress-fill" style={{ width: `${percent}%` }} />
      </span>
    </span>
  )
}
