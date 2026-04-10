import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiDelete, apiGet, apiPost } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { PRESETS, CATEGORIES } from '../data/presets.js'
import { CategoryDoughnut } from '../components/charts/EmissionCharts.jsx'
import { loadGuestLogs, newLocalId, saveGuestLogs } from '../utils/localLogs.js'

function totalsMap(logs) {
  const m = { food: 0, transport: 0, energy: 0 }
  for (const l of logs) {
    if (m[l.category] !== undefined) m[l.category] += l.co2eKg
  }
  return m
}

export function LogPage() {
  const { isAuthenticated } = useAuth()
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [customLabel, setCustomLabel] = useState('')
  const [customCategory, setCustomCategory] = useState('transport')
  const [customCo2, setCustomCo2] = useState('1')

  const loadLogs = useCallback(async () => {
    setError(null)
    if (isAuthenticated) {
      const q = categoryFilter === 'all' ? '' : `?category=${categoryFilter}`
      const data = await apiGet(`/logs${q}`)
      setLogs(
        data.logs.map((l) => ({
          id: l.id,
          category: l.category,
          activityKey: l.activityKey,
          label: l.label,
          co2eKg: l.co2eKg,
          quantity: l.quantity,
          loggedAt: l.loggedAt,
          notes: l.notes,
        }))
      )
    } else {
      const all = loadGuestLogs()
      const filtered =
        categoryFilter === 'all' ? all : all.filter((l) => l.category === categoryFilter)
      setLogs(filtered)
    }
    setLoading(false)
  }, [isAuthenticated, categoryFilter])

  useEffect(() => {
    setLoading(true)
    loadLogs().catch((e) => {
      setError(e.message || 'Failed to load logs')
      setLoading(false)
    })
  }, [loadLogs])

  const filteredTotals = useMemo(() => totalsMap(logs), [logs])
  const runningTotal = useMemo(() => logs.reduce((s, l) => s + l.co2eKg, 0), [logs])

  async function addPreset(p) {
    setError(null)
    const entry = {
      category: p.category,
      activityKey: p.key,
      label: p.label,
      co2eKg: p.co2eKg,
      quantity: 1,
      loggedAt: new Date().toISOString(),
      notes: '',
    }
    if (isAuthenticated) {
      await apiPost('/logs', entry)
      await loadLogs()
    } else {
      const id = newLocalId()
      const next = [...loadGuestLogs(), { ...entry, id }]
      saveGuestLogs(next)
      await loadLogs()
    }
  }

  async function addCustom(e) {
    e.preventDefault()
    setError(null)
    const co2 = Number.parseFloat(String(customCo2))
    if (!customLabel.trim() || Number.isNaN(co2) || co2 < 0) {
      setError('Enter a label and a valid CO₂e amount.')
      return
    }
    const entry = {
      category: customCategory,
      activityKey: 'custom',
      label: customLabel.trim(),
      co2eKg: co2,
      quantity: 1,
      loggedAt: new Date().toISOString(),
      notes: '',
    }
    if (isAuthenticated) {
      await apiPost('/logs', entry)
      setCustomLabel('')
      await loadLogs()
    } else {
      const id = newLocalId()
      const next = [...loadGuestLogs(), { ...entry, id }]
      saveGuestLogs(next)
      setCustomLabel('')
      await loadLogs()
    }
  }

  async function removeLog(id) {
    setError(null)
    if (isAuthenticated) {
      await apiDelete(`/logs/${id}`)
      await loadLogs()
    } else {
      const next = loadGuestLogs().filter((l) => l.id !== id)
      saveGuestLogs(next)
      await loadLogs()
    }
  }

  return (
    <div className="page-log">
      <header className="page-header">
        <h1>Activity log</h1>
        <p className="page-header__sub">
          {isAuthenticated
            ? 'Entries are saved to your account.'
            : 'Entries stay in this browser (localStorage) until you sign in and import them.'}
        </p>
      </header>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <section className="card">
        <h2 className="card__title">Quick add</h2>
        <div className="preset-grid">
          {PRESETS.map((p) => (
            <button key={p.key} type="button" className="preset-chip" onClick={() => addPreset(p)}>
              <span className="badge">{p.category}</span>
              <span>{p.label}</span>
              <span className="preset-chip__co2">{p.co2eKg} kg</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card__title">Custom entry</h2>
        <form onSubmit={addCustom} className="custom-form">
          <div className="field">
            <label htmlFor="label">Description</label>
            <input
              id="label"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g. Short flight segment"
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="cat">Category</label>
              <select id="cat" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="co2">CO₂e (kg)</label>
              <input
                id="co2"
                type="number"
                min="0"
                step="0.01"
                value={customCo2}
                onChange={(e) => setCustomCo2(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn--primary">
            Add entry
          </button>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <h2 className="card__title" style={{ margin: 0 }}>
            Your entries
          </h2>
          <label className="filter-field">
            <span className="sr-only">Filter by category</span>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="stat-grid" style={{ marginBottom: '1rem' }}>
          <div className="stat">
            <p className="stat__label">Running total (this view)</p>
            <p className="stat__value">{runningTotal.toFixed(2)} kg</p>
          </div>
        </div>

        {loading ? (
          <p role="status">Loading…</p>
        ) : logs.length === 0 ? (
          <p role="status">No activities match this filter.</p>
        ) : (
          <ul className="log-list">
            {logs.map((l) => (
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
                  <button type="button" className="btn btn--danger btn--small" onClick={() => removeLog(l.id)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="card__title">Visual summary</h2>
        <CategoryDoughnut totalsByCategory={filteredTotals} />
      </section>
    </div>
  )
}
