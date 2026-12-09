import { createClient } from '@supabase/supabase-js'

// Vite läser in variabler från .env som börjar med VITE_.
// Den publika nyckeln (publishable key) får synas i webbläsaren:
// det är Row Level Security i databasen som skyddar datan.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error(
    'Supabase saknas: kopiera .env.example till .env och fyll i VITE_SUPABASE_URL och VITE_SUPABASE_PUBLISHABLE_KEY.',
  )
}

// En enda klient som hela appen delar.
export const supabase = createClient(url, key)
