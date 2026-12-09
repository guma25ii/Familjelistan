import { supabase } from '../lib/supabase'
import type { ListType, ProjectWithCounts } from '../lib/types'

// Hämtar projekt med sina listor och sakernas status i ett enda anrop.
// Supabase följer främmande nycklar: projects -> lists -> items.
export function fetchProjects(completed: boolean) {
  const query = supabase.from('projects').select('*, lists(type, items(is_done, created_at, created_by))')

  return completed
    ? query.not('completed_at', 'is', null).order('completed_at', { ascending: false })
    : query.is('completed_at', null).order('created_at')
}

// Räknar saker som inte är avbockade i projektets lista av en viss typ.
export function remaining(project: ProjectWithCounts, type: ListType): number {
  const list = project.lists.find((l) => l.type === type)
  return list ? list.items.filter((i) => !i.is_done).length : 0
}
