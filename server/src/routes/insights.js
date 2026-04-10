import { Router } from 'express'
import { ActivityLog } from '../models/ActivityLog.js'
import { authRequired } from '../middleware/auth.js'
import {
  rankCategoriesByEmissions,
  tipsForCategories,
  startOfWeek,
  endOfWeek,
  weeklyGoalFromPreviousWeek,
  sumCo2InRange,
} from '../utils/insights.js'

const router = Router()
router.use(authRequired)

router.get('/', async (req, res) => {
  const now = new Date()
  const thisWeekStart = startOfWeek(now)
  const thisWeekEnd = endOfWeek(thisWeekStart)
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = thisWeekStart

  const logs = await ActivityLog.find({ userId: req.userId }).lean()
  const simplified = logs.map((l) => ({
    category: l.category,
    co2eKg: l.co2eKg,
    loggedAt: l.loggedAt,
  }))

  const ranked = rankCategoriesByEmissions(
    logs.map((l) => ({ category: l.category, co2eKg: l.co2eKg }))
  )
  const tips = tipsForCategories(ranked)

  const currentWeekTotal = sumCo2InRange(simplified, thisWeekStart, thisWeekEnd)
  const lastWeekTotal = sumCo2InRange(simplified, lastWeekStart, lastWeekEnd)
  const { targetKg, basis } = weeklyGoalFromPreviousWeek(currentWeekTotal, lastWeekTotal)

  const percentOfWeeklyTarget =
    targetKg > 0 ? Math.min(100, Math.round((currentWeekTotal / targetKg) * 1000) / 10) : 0

  res.json({
    topCategories: ranked.filter((r) => r.co2eKg > 0).slice(0, 3),
    tips,
    weeklyGoal: {
      targetKg: Math.round(targetKg * 1000) / 1000,
      currentWeekKg: Math.round(currentWeekTotal * 1000) / 1000,
      lastWeekKg: Math.round(lastWeekTotal * 1000) / 1000,
      basis,
      percentOfWeeklyTarget,
      underBudget: currentWeekTotal <= targetKg,
    },
  })
})

export default router
