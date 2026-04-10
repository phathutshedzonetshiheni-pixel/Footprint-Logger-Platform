import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="page-home">
      <section className="hero card">
        <p className="hero__eyebrow">Environmental footprint</p>
        <h1>Track activities. See your CO₂ impact. Improve week by week.</h1>
        <p className="hero__lead">
          Log transport, food, and energy-related activities with illustrative CO₂e values, explore charts, and
          compare your trends to a community average when you sign in.
        </p>
        <div className="hero__actions">
          <Link to="/log" className="btn btn--primary">
            Start logging
          </Link>
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn--ghost">
              Open dashboard
            </Link>
          ) : (
            <Link to="/register" className="btn btn--ghost">
              Create account
            </Link>
          )}
        </div>
      </section>
      <section className="feature-grid">
        <article className="card">
          <h2 className="card__title">Activity log</h2>
          <p>Preset and custom entries, running totals, category filters, and charts — with local storage before you sign up.</p>
        </article>
        <article className="card">
          <h2 className="card__title">Dashboard</h2>
          <p>Weekly breakdown, streaks, and optional comparison to a community average over the last seven days.</p>
        </article>
        <article className="card">
          <h2 className="card__title">Insights</h2>
          <p>See your highest-emission categories, practical tips, and progress toward a weekly reduction goal.</p>
        </article>
      </section>
    </div>
  )
}
