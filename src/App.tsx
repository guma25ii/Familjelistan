import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import ArchivePage from './pages/ArchivePage'
import HomePage from './pages/HomePage'
import ListPage from './pages/ListPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProjectPage from './pages/ProjectPage'

// Alla sidor i appen samlade på ett ställe.
// Sidorna inuti <Layout> får gemensam sidhuvud-rad.
export default function App() {
  return (
    <Routes>
      <Route path="/logga-in" element={<LoginPage />} />

      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/lista/:listId" element={<ListPage />} />
        <Route path="/projekt/:projectId" element={<ProjectPage />} />
        <Route path="/arkiv" element={<ArchivePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
