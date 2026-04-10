import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { Home } from './pages/Home.jsx'
import { LogPage } from './pages/LogPage.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { InsightsPage } from './pages/InsightsPage.jsx'
import { Login } from './pages/Login.jsx'
import { Register } from './pages/Register.jsx'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/log" element={<LogPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AppShell>
  )
}
