import type { AuthError } from '@supabase/supabase-js'

// Supabase svarar på engelska. Här översätter vi de vanligaste felen
// till begriplig svenska, utifrån felets kod.
const messages: Record<string, string> = {
  invalid_credentials: 'Fel e-post eller lösenord.',
  user_already_exists: 'Det finns redan ett konto med den e-postadressen.',
  email_exists: 'Det finns redan ett konto med den e-postadressen.',
  weak_password: 'Lösenordet är för svagt. Välj minst 6 tecken.',
  email_not_confirmed: 'Du behöver bekräfta din e-post först.',
  validation_failed: 'Kontrollera att e-postadressen är rätt skriven.',
  over_request_rate_limit: 'För många försök. Vänta en stund och prova igen.',
}

export function toSwedish(error: AuthError): string {
  return (error.code && messages[error.code]) || 'Något gick fel. Försök igen.'
}
