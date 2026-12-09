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
