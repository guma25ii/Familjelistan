import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { useRealtime } from '../lib/useRealtime'
import type { Household, HouseholdMember } from '../lib/types'
import { HouseholdContext } from './HouseholdContext'
import SetupHouseholdPage from './SetupHouseholdPage'
import WaitingPage from './WaitingPage'

// "Grind" som avgör vad en inloggad användare får se:
//  - inget hushåll         -> sidan för att skapa eller gå med
//  - väntar på godkännande -> väntesidan
//  - godkänd               -> resten av appen
export default function HouseholdGate() {
  const { session } = useAuth()
  const userId = session!.user.id // RequireAuth garanterar att vi är inloggade

  const [membership, setMembership] = useState<HouseholdMember | null>(null)
  const [household, setHousehold] = useState<Household | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  // Hämtar min medlemsrad och, via relationen, hushållet den pekar på.
  // maybeSingle() ger null i stället för fel om raden saknas.
  const fetchMembership = useCallback(
    () =>
      supabase
        .from('household_members')
        .select('*, households(id, name, invite_code)')
        .eq('user_id', userId)
        .maybeSingle(),
    [userId],
  )

  // Lägger in svaret i state. Används både vid start och vid reload().
  const apply = useCallback(({ data, error }: Awaited<ReturnType<typeof fetchMembership>>) => {
    setFailed(Boolean(error))
    if (!error) {
      const { households, ...member } = data ?? {}
      setMembership(data ? (member as HouseholdMember) : null)
      setHousehold(data ? (households as Household) : null)
    }
    setLoading(false)
  }, [])

  // Hämta en gång när komponenten visas (och om användaren byts).
  useEffect(() => {
    fetchMembership().then(apply)
  }, [fetchMembership, apply])

  // Låter andra komponenter be om en ny hämtning, t.ex. efter "Gå med".
  const reload = useCallback(async () => {
    apply(await fetchMembership())
  }, [fetchMembership, apply])

  // Blir man godkänd (eller nekad) uppdateras sidan av sig själv.
  useRealtime('household_members', `user_id=eq.${userId}`, reload)

  if (loading) return <p className="center-page placeholder">Laddar...</p>
  if (failed) return <p className="center-page">Kunde inte hämta ditt hushåll. Ladda om sidan.</p>

  const value = { membership, household, reload }

  return (
    <HouseholdContext.Provider value={value}>
      {!membership && <SetupHouseholdPage />}
      {membership?.status === 'pending' && <WaitingPage />}
      {membership?.status === 'approved' && <Outlet />}
    </HouseholdContext.Provider>
  )
}
