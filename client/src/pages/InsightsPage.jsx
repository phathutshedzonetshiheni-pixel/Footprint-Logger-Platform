import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { apiGet } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { loadGuestLogs } from '../utils/localLogs.js'
import {
  rankCategoriesByEmissions,
  tipsForCategories,
  startOfWeek,
  endOfWeek,
  sumCo2InRange,
  weeklyGoalFromPreviousWeek,
} from '../utils/insights.js'

function buildGuestInsights() {
  const logs = loadGuestLogs().map((l) => ({
    category: l.category,
    co2eKg: l.co2eKg,
    loggedAt: l.loggedAt,
  }))
  const ranked = rankCategoriesByEmissions(logs)
  const tips = tipsForCategories(ranked)
  const now = new Date()
  const thisWeekStart = startOfWeek(now)
  const thisWeekEnd = endOfWeek(thisWeekStart)
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = thisWeekStart
  const currentWeekTotal = sumCo2InRange(logs, thisWeekStart, thisWeekEnd)
  const lastWeekTotal = sumCo2InRange(logs, lastWeekStart, lastWeekEnd)
  const { targetKg, basis } = weeklyGoalFromPreviousWeek(currentWeekTotal, lastWeekTotal)
  const percentOfWeeklyTarget =
    targetKg > 0 ? Math.min(100, Math.round((currentWeekTotal / targetKg) * 1000) / 10) : 0
  return {
    topCategories: ranked.filter((r) => r.co2eKg > 0).slice(0, 3),
    tips,
    weeklyGoal: {
      targetKg,
      currentWeekKg: currentWeekTotal,
      lastWeekKg: lastWeekTotal,
      basis,
      percentOfWeeklyTarget,
      underBudget: currentWeekTotal <= targetKg,
    },
  }
}

export function InsightsPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setError(null)
    if (!isAuthenticated) {
      setData(buildGuestInsights())
      setLoading(false)
      return
    }
    setLoading(true)
    apiGet('/insights')
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load insights'))
      .finally(() => setLoading(false))
  }, [isAuthenticated, location.key, location.pathname])

  return (
    <div className="page-insights">
      <header className="page-header">
        <h1>Insights</h1>
        <p className="page-header__sub">
          {isAuthenticated
            ? 'Personalized tips and weekly goals from your saved logs.'
            : 'Preview based on activities stored locally in this browser.'}
        </p>
      </header>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p role="status">Loading…</p>
      ) : (
        <>
          <section className="card">
            <h2 className="card__title">Highest-emission categories</h2>
            {data?.topCategories?.length ? (
              <ol className="insights-list">
                {data.topCategories.map((row) => (
                  <li key={row.category}>
                    <strong>{row.category}</strong> — {row.co2eKg.toFixed(2)} kg CO₂e
                  </li>
                ))}
              </ol>
            ) : (
              <p role="status">No data yet — log a few activities first.</p>
            )}
          </section>

          <section className="card">
            <h2 className="card__title">Tips</h2>
            {data?.tips?.length ? (
              <ul className="tips-list">
                {data.tips.map((t, i) => (
                  <li key={i}>
                    <span className="badge">{t.category}</span> {t.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status">Tips will appear once you have emissions in a category.</p>
            )}
          </section>

          <section className="card">
            <h2 className="card__title">Weekly goal</h2>
            {data?.weeklyGoal && (
              <>
                <p>
                  Target for this week: <strong>{data.weeklyGoal.targetKg?.toFixed(2)} kg</strong> (
                  {String(data.weeklyGoal.basis || '').replace(/_/g, ' ')})
                </p>
                <p>
                  So far this week: <strong>{data.weeklyGoal.currentWeekKg?.toFixed(2)} kg</strong> (
                  {data.weeklyGoal.percentOfWeeklyTarget ?? 0}% of weekly target)
                </p>
                <p>
                  Status:{' '}
                  <strong>
                    {data.weeklyGoal.underBudget ? 'Within goal' : 'Above goal — small steps still help.'}
                  </strong>
                </p>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
