import { useEffect, useState } from 'react'
import { useHousehold } from '../household/HouseholdContext'
import { errorMessage } from '../lib/errors'
import { supabase } from '../lib/supabase'
import type { HouseholdMember } from '../lib/types'
import { useRealtime } from '../lib/useRealtime'

// Visar hushållets inbjudningskod och medlemmar.
// Admin kan godkänna nya medlemmar och ta bort medlemmar.
export default function HouseholdPage() {
  const { household, membership } = useHousehold()
  const isAdmin = membership?.role === 'admin'

  const [members, setMembers] = useState<HouseholdMember[]>([])
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // RLS ser till att vi bara får medlemmarna i vårt eget hushåll.
  const fetchMembers = () => supabase.from('household_members').select('*').order('created_at')

  const apply = ({ data, error }: Awaited<ReturnType<typeof fetchMembers>>) => {
    if (error) setError(errorMessage(error))
    else setMembers(data as HouseholdMember[])
  }

  async function loadMembers() {
    apply(await fetchMembers())
  }

  // Hämta medlemmarna när sidan visas.
  useEffect(() => {
    fetchMembers().then(apply)
  }, [])

  // Nya ansökningar och godkännanden syns direkt.
  useRealtime('household_members', `household_id=eq.${household!.id}`, loadMembers)

  async function approve(userId: string) {
    const { error } = await supabase.rpc('approve_member', { p_user_id: userId })
    if (error) setError(errorMessage(error))
    loadMembers()
  }

  async function remove(member: HouseholdMember) {
    const text =
      member.status === 'pending'
        ? `Neka ${member.display_name}?`
        : `Ta bort ${member.display_name} från hushållet?`
    if (!window.confirm(text)) return

    const { error } = await supabase.rpc('remove_member', { p_user_id: member.user_id })
    if (error) setError(errorMessage(error))
    loadMembers()
  }

  async function copyCode() {
    await navigator.clipboard.writeText(household!.invite_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Dela upp listan i två grupper med filter.
  const pending = members.filter((m) => m.status === 'pending')
  const approved = members.filter((m) => m.status === 'approved')

  return (
    <>
      <section className="section">
        <h2>{household?.name}</h2>
        <div className="panel">
          <p className="placeholder">Dela koden med familjen så att de kan gå med:</p>
          <p className="invite-code">{household?.invite_code}</p>
          <button type="button" className="button" onClick={copyCode}>
            {copied ? 'Kopierad!' : 'Kopiera koden'}
          </button>
        </div>
      </section>

      {error && <p className="message message-error">{error}</p>}

      {pending.length > 0 && (
        <section className="section">
          <h2>Väntar på godkännande</h2>
          <ul className="member-list">
            {pending.map((m) => (
              <li key={m.user_id} className="member">
                <span className="member-name">{m.display_name}</span>
                {isAdmin && (
                  <span className="member-actions">
                    <button type="button" className="button button-small" onClick={() => approve(m.user_id)}>
                      Godkänn
                    </button>
                    <button type="button" className="link-button" onClick={() => remove(m)}>
                      Neka
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section">
        <h2>Medlemmar</h2>
        <ul className="member-list">
          {approved.map((m) => (
            <li key={m.user_id} className="member">
              <span className="member-name">
                {m.display_name}
                {m.role === 'admin' && <span className="badge">Admin</span>}
              </span>
              {isAdmin && m.user_id !== membership?.user_id && (
                <button type="button" className="link-button" onClick={() => remove(m)}>
                  Ta bort
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        {/* Efter utloggning skickar RequireAuth oss till inloggningen. */}
        <button type="button" className="link-button" onClick={() => supabase.auth.signOut()}>
          Logga ut
        </button>
      </section>
    </>
  )
}
