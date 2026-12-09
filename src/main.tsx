import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/nunito' // typsnittet följer med i bygget, ingen extern förfrågan
import './index.css'
import App from './App.tsx'
import AuthProvider from './auth/AuthProvider.tsx'
import { theme } from './lib/season.ts'

// data-theme på <html> låter CSS byta färger efter årstid.
document.documentElement.dataset.theme = theme.name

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
