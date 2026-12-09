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

export type ListType = 'shopping' | 'todo'

export type List = {
  id: string
  household_id: string
  project_id: string | null // null = vanlig lista, annars en lista i ett projekt
  name: string
  type: ListType
  created_at: string
}

// Svenska etiketter för listtyperna, samlade på ett ställe.
export const listTypeLabel: Record<ListType, string> = {
  shopping: 'Inköpslista',
  todo: 'Att göra',
}

export type Item = {
  id: string
  list_id: string
  household_id: string
  text: string
  is_done: boolean
  created_at: string
}
