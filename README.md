# 🎄 Familjelistan

**En app för hela familjen: gemensamma inköpslistor, att göra-listor och projekt, synkade i realtid mellan allas mobiler.**

👉 **Prova live: [familjelistan.netlify.app](https://familjelistan.netlify.app)** (skapa ett konto och starta ett eget hushåll)

![Startsidan i fyra årstidsteman: jul, vår, sommar och höst](docs/bilder/arstider.png)

![Inloggning, en inköpslista, ett projekt och hushållssidan](docs/bilder/vyer.png)

---

## Vad appen gör

- **Hushåll med inbjudningskod.** Den som skapar hushållet blir admin och får en kod som delas med familjen. Nya medlemmar måste godkännas av admin innan de ser något.
- **Listor.** Inköpslistor och att göra-listor med egen ikon och en räknare som visar hur mycket som är klart, till exempel `2/5`.
- **Privata listor.** En lista kan vara "Bara för mig", till exempel julklappar, och då ser ingen annan i hushållet den. Det skyddas i databasen och inte bara i gränssnittet.
- **Projekt.** Ett projekt, till exempel "Måla altanen", har både en inköpslista och en att göra-lista. När projektet markeras klart blir det konfettifest och projektet flyttas till arkivet.
- **Realtid.** När någon bockar av mjölken i affären syns det direkt i de andras mobiler, utan att någon behöver ladda om.
- **Årstidsteman.** Utseendet byter automatiskt efter årstid: jul i december, vinter, vår, sommar och höst med Halloween-känsla. Lägg till `?tema=visning` i adressen för att se alla teman byta var femte sekund.
- **Installerbar app (PWA).** Kan läggas på hemskärmen och öppnas i helskärm som en vanlig app.

## Teknik

| Del | Val | Varför |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite | Komponenter och typsäkerhet, med snabb utvecklingsserver |
| Routing | React Router | Egna adresser för varje lista och projekt (`/lista/:id`) |
| Backend | Supabase (Postgres, Auth, Realtime) | Riktig databas, inloggning och realtid utan att jag behöver driva en egen server |
| Säkerhet | Row Level Security i Postgres | Databasen själv avgör vem som får se vad |
| Hosting | Netlify | Bygger och publicerar automatiskt vid varje push till `main` |
| App | vite-plugin-pwa | Manifest och service worker för installation och snabb laddning |

Allt körs inom gratisnivåerna hos Supabase och Netlify.

## Hur det hänger ihop

```
  Mobil / dator (React-app)
        │  supabase-js
        ▼
  Supabase ──► Auth        (vem är du?)
          ├──► Postgres    (data + RLS: vad får du se?)
          └──► Realtime    (säg till när något ändras)
```

Appen har **ingen egen backend-kod**. React-appen pratar direkt med databasen via Supabase. Det fungerar säkert eftersom varje tabell har regler (RLS-policyer) som kontrolleras på varje fråga.

### Datamodell

```
households ─┬─ household_members   (vem är med, roll: admin/member, status: pending/approved)
            ├─ projects
            └─ lists ── items      (en lista kan höra till ett projekt eller stå fritt)
```

Varje rad har ett `household_id`. Sammansatta främmande nycklar, `(list_id, household_id)`, gör att en vara aldrig kan hamna i en lista som tillhör ett annat hushåll.

### Säkerhet, enkelt förklarat

Den "publika" nyckeln i appen (`VITE_SUPABASE_PUBLISHABLE_KEY`) är gjord för att synas i webbläsaren, så den skyddar ingenting. Skyddet finns i databasen:

1. **RLS-policyer** på varje tabell. En fråga som `select * from lists` returnerar bara rader i hushåll där du är **godkänd** medlem. Privata listor returneras bara till ägaren.
2. **Hjälpfunktionerna `is_member()` och `is_admin()`** används av policyerna. De är `security definer` så att de inte fastnar i sina egna regler.
3. **Databasfunktioner (RPC)** för känsliga steg: `create_household`, `join_household`, `approve_member`, `remove_member` och `create_project`. Det betyder att man till exempel inte kan göra sig själv till admin genom att skicka en egen `update`.
4. **En trigger** som stoppar att en delad lista görs privat i efterhand, eftersom den då skulle "försvinna" för de andra.
5. **Tester** i `supabase/tests/rls_test.sql` loggar in som olika användare och kontrollerar att en utomstående inte kan läsa eller ändra något.

Så om någon annan skapar ett konto och ett eget hushåll ser de bara sitt eget, även om alla använder samma app och databas.

### Realtid

Hooken `useRealtime(tabell, filter, onChange)` prenumererar på ändringar i Postgres via Supabase Realtime. När något ändras hämtas listan om. Hämtningarna slås ihop med en kort fördröjning, så att tio snabba avbockningar inte ger tio hämtningar. När man återvänder till fliken hämtas allt om, ifall mobilen har sovit.

## Projektstruktur

```
src/
  auth/         inloggning, session och skydd av sidor (RequireAuth)
  household/    hushåll: skapa, gå med, vänta på godkännande (HouseholdGate)
  pages/        en fil per sida: start, lista, projekt, arkiv, hushåll
  lists/        listkomponenter: ItemList, NewListForm, IconPicker, Progress
  projects/     projektkort, nytt projekt, konfettifesten
  components/   layout och årstidsdekor
  lib/          Supabase-klient, typer, felmeddelanden, realtid, teman
supabase/
  migrations/   SQL för tabeller, RLS, funktioner (körs i nummerordning)
  tests/        RLS-tester
```

## Så byggdes den: ett samarbete med AI

Familjelistan byggdes av mig tillsammans med **Claude (Anthropic)** som AI-parprogrammerare. Jag utbildar mig till webbutvecklare, och ett mål med projektet var att lära mig arbeta med en AI-assistent på ett strukturerat sätt.

**Så delade vi upp arbetet:**

- **Jag** stod för idén, kraven och besluten. Jag skötte också allt i Supabase och Netlify, testade varje steg i min egen miljö och godkände eller bad om ändringar. Några beslut som var mina: att admin ska godkänna nya medlemmar, att det ska finnas privata listor, räknaren `12/14` och de (medvetet överdrivna) årstidstemana.
- **Claude** föreslog plan och datamodell, skrev koden och SQL:en och förklarade varje del. Claude verifierade också ändringarna med RLS-tester mot en lokal Postgres och med automatiska skärmdumpar innan de pushades.

**Arbetsgången vi höll fast vid:**

1. **Plan först.** Hela appen delades upp i tio steg innan någon kod skrevs.
2. **Datamodell före kod.** Tabeller och säkerhetsregler föreslogs och godkändes innan de byggdes.
3. **Ett steg = en pull request.** Varje steg fick en egen PR med en beskrivning av vad som ändrats och hur man testar det. Se [historiken av PR:er](https://github.com/guma25ii/familjelistan/pulls?q=is%3Apr+is%3Aclosed).
4. **Testa innan nästa steg.** Efter varje steg testade jag själv och sa OK innan vi gick vidare.
5. **Fråga hellre än gissa.** Oklara krav, till exempel hur nya medlemmar ska släppas in, blev frågor till mig i stället för antaganden.
6. **Förstå, inte bara kopiera.** När något gick fel, till exempel att ett långt listnamn sprack ut ur kortet, fick jag ledtrådar och fick själv förklara varför felet uppstod och varför lösningen fungerar.

**Det här lärde jag mig på vägen:** Row Level Security och varför säkerheten hör hemma i databasen, realtidsprenumerationer, React Context för inloggning och hushåll, optimistiska uppdateringar, miljövariabler och hemligheter, PWA:er och hur en automatisk deploy-kedja från GitHub till Netlify fungerar.

## Kör lokalt

1. Skapa ett gratis projekt på [supabase.com](https://supabase.com).
2. Kör SQL-filerna i `supabase/migrations/` i nummerordning i Supabase SQL Editor.
3. Kopiera `.env.example` till `.env` och fyll i Project URL och Publishable key.
4. Kör:

```bash
npm install
npm run dev
```

Öppna sedan adressen som visas i terminalen (oftast http://localhost:5173).

| Skript | Gör |
| --- | --- |
| `npm run dev` | startar utvecklingsservern |
| `npm run build` | typkontrollerar och bygger för produktion |
| `npm run lint` | kör lintern |

## Publicering (Netlify)

Inställningarna ligger i `netlify.toml`: byggkommando, mapp och en omdirigering så att adresser som `/lista/123` fungerar vid omladdning. Miljövariablerna `VITE_SUPABASE_URL` och `VITE_SUPABASE_PUBLISHABLE_KEY` läggs in i Netlify, eftersom `.env` aldrig checkas in. I Supabase sätts **Site URL** till Netlify-adressen, så att länkar i bekräftelsemejl leder rätt.

## Installera appen

- **Android/Chrome:** öppna sidan, tryck på menyn ⋮ och välj "Installera".
- **iPhone/Safari:** tryck på dela-knappen och välj "Lägg till på hemskärmen".
- **Dator (Chrome/Edge):** klicka på installera-ikonen i adressfältet.
