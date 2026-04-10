const STORAGE_KEY = 'footprintLogger_guestLogs'

function safeParse(raw) {
  try {
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function loadGuestLogs() {
  if (typeof localStorage === 'undefined') return []
  return safeParse(localStorage.getItem(STORAGE_KEY))
}

export function saveGuestLogs(logs) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
}

export function clearGuestLogs() {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

export function guestLogCount() {
  return loadGuestLogs().length
}

export function newLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `g_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}
