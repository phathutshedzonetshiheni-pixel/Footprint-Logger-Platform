import { useState } from 'react'
import { apiPost } from '../api/client.js'
import { clearGuestLogs, loadGuestLogs } from '../utils/localLogs.js'

export function MergeGuestBanner({ onMerged }) {
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(false)

  async function merge() {
    const guest = loadGuestLogs()
    if (!guest.length) return
    setBusy(true)
    setStatus(null)
    try {
      const payload = {
        logs: guest.map((g) => ({
          category: g.category,
          label: g.label,
          co2eKg: g.co2eKg,
          activityKey: g.activityKey || 'custom',
          quantity: g.quantity ?? 1,
          loggedAt: g.loggedAt,
          notes: g.notes || '',
        })),
      }
      await apiPost('/logs/bulk', payload)
      clearGuestLogs()
      setStatus({ type: 'ok', message: `Imported ${guest.length} local activities into your account.` })
      onMerged?.()
    } catch (e) {
      setStatus({ type: 'err', message: e.message || 'Import failed' })
    } finally {
      setBusy(false)
    }
  }

  const count = loadGuestLogs().length
  if (count === 0) return null

  return (
    <div className="alert" role="status">
      <strong>Local activities saved on this device:</strong> {count} item{count === 1 ? '' : 's'}.
      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--primary" disabled={busy} onClick={merge}>
          {busy ? 'Importing…' : 'Add to my account'}
        </button>
      </div>
      {status?.message && (
        <p style={{ marginTop: '0.5rem', marginBottom: 0 }} className={status.type === 'err' ? 'text-error' : ''}>
          {status.message}
        </p>
      )}
    </div>
  )
}
