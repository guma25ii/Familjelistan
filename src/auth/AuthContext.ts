import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type AuthState = {
  session: Session | null
  loading: boolean // true tills vi vet om någon är inloggad
}

export const AuthContext = createContext<AuthState>({ session: null, loading: true })

// Hook som komponenter använder för att läsa inloggningsläget.
export function useAuth() {
  return useContext(AuthContext)
}
