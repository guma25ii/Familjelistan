import { Route, Routes } from 'react-router'
import RequireAuth from './auth/RequireAuth'
import Layout from './components/Layout'
import HouseholdGate from './household/HouseholdGate'
import ArchivePage from './pages/ArchivePage'
import HomePage from './pages/HomePage'
import HouseholdPage from './pages/HouseholdPage'
import ListPage from './pages/ListPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProjectPage from './pages/ProjectPage'

// Alla sidor i appen samlade på ett ställe.
// Sidorna inuti <RequireAuth> kräver inloggning,
// <HouseholdGate> kräver att man är godkänd medlem i ett hushåll,
// och sidorna inuti <Layout> får gemensamt sidhuvud.
export default function App() {
  return (
    <Routes>
      <Route path="/logga-in" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<HouseholdGate />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/lista/:listId" element={<ListPage />} />
            <Route path="/projekt/:projectId" element={<ProjectPage />} />
            <Route path="/arkiv" element={<ArchivePage />} />
            <Route path="/hushall" element={<HouseholdPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
