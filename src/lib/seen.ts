import { useEffect } from 'react'

// Håller koll på när du senast öppnade varje lista och projekt, så att
// startsidan kan visa en "Nytt"-prick när någon annan har lagt till något.
// Sparas bara i webbläsaren (localStorage), alltså per enhet.

const KEY = 'familjelistan-sett'

type SeenData = {
  start: string // när appen användes första gången på den här enheten
  seen: Record<string, string> // id -> när den senast öppnades
}

function read(): SeenData {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as SeenData
  } catch {
    // Trasig data: börja om.
  }
  // Första gången: allt som redan finns räknas som sett.
  const fresh: SeenData = { start: new Date().toISOString(), seen: {} }
  localStorage.setItem(KEY, JSON.stringify(fresh))
  return fresh
}

export function markSeen(id: string) {
  const data = read()
  data.seen[id] = new Date().toISOString()
  localStorage.setItem(KEY, JSON.stringify(data))
}

// Det som har lagts till efter den här tiden räknas som nytt.
function seenAt(data: SeenData, id: string): string {
  return data.seen[id] ?? data.start
}

type Created = { created_at: string; created_by: string | null }

// Sant om någon annan än du har skapat något av raderna sedan du sist öppnade id.
// Datumen jämförs som Date så att olika tidszonsformat inte spelar roll.
export function hasNews(id: string, rows: Created[], myId: string): boolean {
  const since = new Date(seenAt(read(), id)).getTime()
  return rows.some(
    (row) => row.created_by !== null && row.created_by !== myId && new Date(row.created_at).getTime() > since,
  )
}

// Markerar en lista eller ett projekt som sett när sidan öppnas, och igen när
// man lämnar den, så att det som kom in medan man tittade inte räknas som nytt.
export function useMarkSeen(id: string | undefined) {
  useEffect(() => {
    if (!id) return
    markSeen(id)
    return () => markSeen(id)
  }, [id])
}
