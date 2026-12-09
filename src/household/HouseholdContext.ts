import { createContext, useContext } from 'react'
import type { Household, HouseholdMember } from '../lib/types'

// Den inloggade användarens medlemskap och hushåll.
// Är medlemskapet null har användaren inget hushåll än.
export type HouseholdState = {
  membership: HouseholdMember | null
  household: Household | null
  reload: () => Promise<void>
}

export const HouseholdContext = createContext<HouseholdState | null>(null)

export function useHousehold() {
  const value = useContext(HouseholdContext)
  if (!value) throw new Error('useHousehold måste användas inuti HouseholdGate')
  return value
}
