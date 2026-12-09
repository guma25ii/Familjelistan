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
  owner_id: string | null // null = delad med hushållet, annars privat för den personen
  icon: string | null // null = standardikonen för typen
  name: string
  type: ListType
  created_at: string
  created_by: string | null // vem som skapade listan (null för gamla listor)
}

// Svenska etiketter för listtyperna, samlade på ett ställe.
export const listTypeLabel: Record<ListType, string> = {
  shopping: 'Inköpslista',
  todo: 'Att göra',
}

export const listTypeIcon: Record<ListType, string> = {
  shopping: '🛒',
  todo: '✅',
}

// Listans egen ikon om den har en, annars typens standardikon.
export function listIcon(list: Pick<List, 'icon' | 'type'>): string {
  return list.icon ?? listTypeIcon[list.type]
}

export type Item = {
  id: string
  list_id: string
  household_id: string
  text: string
  is_done: boolean
  created_at: string
  created_by: string | null
}

export type Project = {
  id: string
  household_id: string
  name: string
  completed_at: string | null // null = aktivt, annars när det blev klart
  created_at: string
  created_by: string | null
}

// Det som behövs för att räkna "12/14" och avgöra om något är nytt.
export type ItemSummary = Pick<Item, 'is_done' | 'created_at' | 'created_by'>

// Ett projekt hämtat tillsammans med sina listor och sakernas status,
// så att vi kan räkna hur mycket som är kvar.
export type ProjectWithCounts = Project & {
  lists: { type: ListType; items: ItemSummary[] }[]
}
