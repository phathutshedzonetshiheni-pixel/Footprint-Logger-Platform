import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import './AppShell.css'

export function AppShell({ children }) {
  const { user, logout, isAuthenticated } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <Link to="/" className="app-brand">
            <span className="app-brand__mark" aria-hidden />
            Footprint Logger
          </Link>
          <nav className="app-nav" aria-label="Main">
            <NavLink to="/" className={({ isActive }) => 'app-nav__link' + (isActive ? ' is-active' : '')} end>
              Home
            </NavLink>
            <NavLink to="/log" className={({ isActive }) => 'app-nav__link' + (isActive ? ' is-active' : '')}>
              Log activity
            </NavLink>
            <NavLink
              to="/insights"
              className={({ isActive }) => 'app-nav__link' + (isActive ? ' is-active' : '')}
            >
              Insights
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => 'app-nav__link' + (isActive ? ' is-active' : '')}
              >
                Dashboard
              </NavLink>
            )}
          </nav>
          <div className="app-header__actions">
            <label className="theme-switch">
              <span className="sr-only">Theme</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                aria-label="Color theme"
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            {isAuthenticated ? (
              <>
                <span className="app-user" title={user?.email}>
                  {user?.name || user?.email}
                </span>
                <button type="button" className="btn btn--ghost" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost">
                  Log in
                </Link>
                <Link to="/register" className="btn btn--primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <div className="app-footer__inner">
          <p>Footprint Logger — estimate CO₂e from everyday activities. Values are illustrative.</p>
        </div>
      </footer>
    </div>
  )
}
