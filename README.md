# Familjelistan

En app för familjen för att hålla koll på inköp och sysslor.

Byggd med React, TypeScript och Vite. Backend (inloggning, databas och realtid) kommer från Supabase.

## Kom igång

1. Kopiera `.env.example` till `.env` och fyll i Project URL och Publishable key från ditt Supabase-projekt.
2. Kör:

```bash
npm install
npm run dev
```

Öppna sedan adressen som visas i terminalen (oftast http://localhost:5173).

## Skript

- `npm run dev` startar utvecklingsservern
- `npm run build` typkontrollerar och bygger för produktion
- `npm run lint` kör lintern

## Databas

SQL-filerna ligger i `supabase/`:

- `migrations/` innehåller tabeller, Row Level Security och databasfunktioner. Kör filerna i nummerordning i Supabase (SQL Editor).
- `tests/rls_test.sql` kontrollerar att ingen utanför hushållet kan se eller ändra data. Alla rader ska visa `OK`.

## Publicering (Netlify)

Appen publiceras på Netlify, som bygger om den automatiskt vid varje push till `main`. Inställningarna ligger i `netlify.toml`.

I Netlify behöver miljövariablerna `VITE_SUPABASE_URL` och `VITE_SUPABASE_PUBLISHABLE_KEY` finnas (Site configuration → Environment variables), eftersom `.env` aldrig checkas in.

## Installera appen (PWA)

- **Android/Chrome:** öppna sidan, tryck på menyn ⋮ och välj "Installera app" eller "Lägg till på startskärmen".
- **iPhone/Safari:** tryck på dela-knappen och välj "Lägg till på hemskärmen".
- **Dator (Chrome/Edge):** klicka på installera-ikonen i adressfältet.
