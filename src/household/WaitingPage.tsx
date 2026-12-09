import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useHousehold } from './HouseholdContext'

// Visas medan en admin ännu inte har godkänt medlemskapet.
// I steg 8 (realtid) uppdateras sidan av sig själv när man blir godkänd.
export default function WaitingPage() {
  const { household, reload } = useHousehold()
  const [checking, setChecking] = useState(false)

  async function checkAgain() {
    setChecking(true)
    await reload()
    setChecking(false)
  }

  return (
    <div className="center-page">
      <h1>Nästan klart!</h1>
      <p>
        Du har bett om att få gå med i <strong>{household?.name}</strong>.
        <br />
        En admin i hushållet behöver godkänna dig.
      </p>
      <button type="button" className="button" onClick={checkAgain} disabled={checking}>
        {checking ? 'Kollar...' : 'Kolla igen'}
      </button>
      <button type="button" className="link-button" onClick={() => supabase.auth.signOut()}>
        Logga ut
      </button>
    </div>
  )
}
