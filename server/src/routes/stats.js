import { Router } from 'express'
import { ActivityLog } from '../models/ActivityLog.js'
import { authRequired } from '../middleware/auth.js'
import { startOfWeek, endOfWeek } from '../utils/insights.js'

const router = Router()
router.use(authRequired)

function dayKey(d) {
  const x = new Date(d)
  return x.toISOString().slice(0, 10)
}

/** Consecutive days with at least one log, counting back from `end` date (inclusive) */
function computeStreak(logDatesDesc, endDate) {
  const daysWithLogs = new Set(logDatesDesc.map(dayKey))
  let streak = 0
  const cur = new Date(endDate)
  cur.setHours(12, 0, 0, 0)
  while (streak < 400) {
    const key = dayKey(cur)
    if (!daysWithLogs.has(key)) break
    streak += 1
    cur.setDate(cur.getDate() - 1)
  }
  return streak
}

router.get('/summary', async (req, res) => {
  const logs = await ActivityLog.find({ userId: req.userId }).lean()
  const totalCo2eKg = logs.reduce((s, l) => s + l.co2eKg, 0)

  const now = new Date()
  const thisWeekStart = startOfWeek(now)
  const thisWeekEnd = endOfWeek(thisWeekStart)
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = thisWeekStart

  let thisWeekTotal = 0
  let lastWeekTotal = 0
  const byDay = {}

  for (const l of logs) {
    const t = new Date(l.loggedAt)
    if (t >= thisWeekStart && t < thisWeekEnd) {
      thisWeekTotal += l.co2eKg
      const k = dayKey(t)
      byDay[k] = (byDay[k] || 0) + l.co2eKg
    }
    if (t >= lastWeekStart && t < lastWeekEnd) {
      lastWeekTotal += l.co2eKg
    }
  }

  const logDates = logs.map((l) => l.loggedAt)
  const streak = computeStreak(logDates, now)

  const weeklyBreakdown = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(thisWeekStart)
    d.setDate(d.getDate() + i)
    const k = dayKey(d)
    weeklyBreakdown.push({ date: k, co2eKg: byDay[k] || 0 })
  }

  res.json({
    totalCo2eKg,
    thisWeekTotal,
    lastWeekTotal,
    streak,
    weeklyBreakdown,
    weekStartsOn: thisWeekStart.toISOString(),
  })
})

router.get('/community', async (req, res) => {
  const days = 7
  const since = new Date()
  since.setDate(since.getDate() - days)
  since.setHours(0, 0, 0, 0)

  const pipeline = [
    { $match: { loggedAt: { $gte: since } } },
    {
      $group: {
        _id: '$userId',
        total: { $sum: '$co2eKg' },
      },
    },
  ]

  const perUser = await ActivityLog.aggregate(pipeline)
  const userTotals = perUser.map((p) => p.total)
  const meanDailyPerUser =
    userTotals.length === 0 ? 0 : userTotals.reduce((a, b) => a + b, 0) / userTotals.length / days

  const userLogs = await ActivityLog.find({
    userId: req.userId,
    loggedAt: { $gte: since },
  }).lean()
  const userSum = userLogs.reduce((s, l) => s + l.co2eKg, 0)
  const userDailyAvg = userSum / days

  let percentile = null
  if (userTotals.length > 1) {
    const sorted = [...userTotals].sort((a, b) => a - b)
    const below = sorted.filter((t) => t < userSum).length
    percentile = Math.round((below / sorted.length) * 100)
  }

  res.json({
    windowDays: days,
    communityMeanDailyKg: Math.round(meanDailyPerUser * 1000) / 1000,
    userTotalKgInWindow: Math.round(userSum * 1000) / 1000,
    userDailyAvgKg: Math.round(userDailyAvg * 1000) / 1000,
    deltaVsCommunity:
      Math.round((userDailyAvg - meanDailyPerUser) * 1000) / 1000,
    sampleUsers: userTotals.length,
    percentile,
  })
})

export default router
