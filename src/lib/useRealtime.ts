import { useEffect, useEffectEvent } from 'react'
import { supabase } from './supabase'

type Table = 'household_members' | 'projects' | 'lists' | 'items'

// Lyssnar på ändringar i en tabell och anropar onChange när något händer.
// Vi läser helt enkelt om datan vid varje ändring i stället för att
// pussla ihop ändringen själva: enkelt, och alltid rätt.
//
// filter, t.ex. "household_id=eq.123", begränsar vilka nya och ändrade
// rader vi hör om. Borttagningar går inte att filtrera i Supabase,
// så dem lyssnar vi på separat.
export function useRealtime(table: Table, filter: string | null, onChange: () => void) {
  // useEffectEvent ger alltid den senaste versionen av onChange,
  // utan att prenumerationen behöver startas om när funktionen ändras.
  const notify = useEffectEvent(onChange)

  useEffect(() => {
    // Flera ändringar i snabb följd (t.ex. "Rensa avbockade") ger bara en omläsning.
    let timer: ReturnType<typeof setTimeout> | undefined
    const trigger = () => {
      clearTimeout(timer)
      timer = setTimeout(notify, 200)
    }

    const channel = supabase
      .channel(`${table}-${crypto.randomUUID()}`) // varje prenumeration behöver ett unikt namn
      .on('postgres_changes', { event: '*', schema: 'public', table, filter: filter ?? undefined }, trigger)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table }, trigger)
      .subscribe()

    // När man kommer tillbaka till appen (t.ex. låser upp mobilen) kan
    // anslutningen ha varit nere. Läs om för säkerhets skull.
    const onVisible = () => {
      if (document.visibilityState === 'visible') trigger()
    }
    document.addEventListener('visibilitychange', onVisible)

    // Städa upp när komponenten försvinner.
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [table, filter])
}
