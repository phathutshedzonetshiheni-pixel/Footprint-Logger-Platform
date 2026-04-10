import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '../api/client.js'
import { MergeGuestBanner } from '../components/MergeGuestBanner.jsx'
import { CategoryDoughnut, WeeklyBar } from '../components/charts/EmissionCharts.jsx'

export function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [community, setCommunity] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setError(null)
    const [sum, comm, logData] = await Promise.all([
      apiGet('/stats/summary'),
      apiGet('/stats/community'),
      apiGet('/logs'),
    ])
    setSummary(sum)
    setCommunity(comm)
    setLogs(logData.logs || [])
  }, [])

  useEffect(() => {
    setLoading(true)
    refresh()
      .catch((e) => setError(e.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [refresh])

  const byCat = { food: 0, transport: 0, energy: 0 }
  for (const l of logs) {
    if (byCat[l.category] !== undefined) byCat[l.category] += l.co2eKg
  }

  return (
    <div className="page-dashboard">
      <header className="page-header">
        <h1>Dashboard</h1>
        <p className="page-header__sub">Totals, weekly view, streak, and community comparison.</p>
      </header>

      <MergeGuestBanner onMerged={refresh} />

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p role="status">Loading dashboard…</p>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat">
              <p className="stat__label">All-time total (logged)</p>
              <p className="stat__value">{summary?.totalCo2eKg?.toFixed(2) ?? '—'} kg</p>
            </div>
            <div className="stat">
              <p className="stat__label">This week</p>
              <p className="stat__value">{summary?.thisWeekTotal?.toFixed(2) ?? '—'} kg</p>
            </div>
            <div className="stat">
              <p className="stat__label">Last week</p>
              <p className="stat__value">{summary?.lastWeekTotal?.toFixed(2) ?? '—'} kg</p>
            </div>
            <div className="stat">
              <p className="stat__label">Day streak</p>
              <p className="stat__value">{summary?.streak ?? 0}</p>
            </div>
          </div>

          <section className="card" style={{ marginTop: '1rem' }}>
            <h2 className="card__title">Community comparison (last {community?.windowDays ?? 7} days)</h2>
            <p>
              Community mean daily footprint (approx.):{' '}
              <strong>{community?.communityMeanDailyKg?.toFixed(3) ?? '—'} kg CO₂e / day</strong>
            </p>
            <p>
              Your daily average in this window:{' '}
              <strong>{community?.userDailyAvgKg?.toFixed(3) ?? '—'} kg</strong>
              {typeof community?.deltaVsCommunity === 'number' && (
                <>
                  {' '}
                  (
                  {community.deltaVsCommunity > 0 ? '+' : ''}
                  {community.deltaVsCommunity.toFixed(3)} vs community mean)
                </>
              )}
            </p>
            {community?.percentile != null && (
              <p>
                You are lower than about <strong>{community.percentile}%</strong> of active loggers in this sample
                (rough percentile).
              </p>
            )}
            <p className="muted small">Based on aggregated logs; illustrative only.</p>
          </section>

          <div className="two-col" style={{ marginTop: '1rem' }}>
            <section className="card">
              <h2 className="card__title">This week by day</h2>
              <WeeklyBar weeklyBreakdown={summary?.weeklyBreakdown} />
            </section>
            <section className="card">
              <h2 className="card__title">All-time mix</h2>
              <CategoryDoughnut totalsByCategory={byCat} />
            </section>
          </div>

          <section className="card">
            <h2 className="card__title">Recent logs</h2>
            {logs.length === 0 ? (
              <p role="status">No logs yet — add activities from the Log page.</p>
            ) : (
              <ul className="log-list">
                {logs.slice(0, 12).map((l) => (
                  <li key={l.id} className="log-list__item">
                    <div>
                      <strong>{l.label}</strong>
                      <div className="log-list__meta">
                        <span className="badge">{l.category}</span>
                        <span>{new Date(l.loggedAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="log-list__right">
                      <span>{l.co2eKg.toFixed(2)} kg</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
