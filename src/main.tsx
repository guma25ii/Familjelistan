import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/nunito' // typsnittet följer med i bygget, ingen extern förfrågan
import './index.css'
import App from './App.tsx'
import AuthProvider from './auth/AuthProvider.tsx'
// Importen räcker: season.ts sätter data-theme på <html> när den laddas,
// så att CSS kan byta färger efter årstid.
import './lib/season.ts'

// BrowserRouter gör att URL:en i adressfältet styr vilken sida som visas.
// AuthProvider gör inloggningsläget tillgängligt i hela appen.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
