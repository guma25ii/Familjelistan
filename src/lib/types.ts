// TypeScript-typer som speglar tabellerna i databasen.
// Kolumnnamnen är snake_case precis som i Postgres.

export type Role = 'admin' | 'member'
export type MemberStatus = 'pending' | 'approved'

export type Household = {
  id: string
  name: string
  invite_code: string
}

export type HouseholdMember = {
  household_id: string
  user_id: string
  display_name: string
  role: Role
  status: MemberStatus
  created_at: string
}
