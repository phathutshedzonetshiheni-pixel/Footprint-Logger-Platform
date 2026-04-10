/** Pure helpers shared with client logic where useful */

const TIPS_BY_CATEGORY = {
  food: [
    'Try one or two meat-free days per week; plant proteins often have a lower footprint.',
    'Reduce food waste by planning meals and using leftovers.',
  ],
  transport: [
    'Combine trips, use public transit, or cycle for short journeys.',
    'Keep tires inflated and drive smoothly to improve fuel efficiency.',
  ],
  energy: [
    'Switch to LED bulbs and turn off devices instead of standby.',
    'Lower heating by 1°C and add draft-proofing where you can.',
  ],
}

export function rankCategoriesByEmissions(logs) {
  const totals = { food: 0, transport: 0, energy: 0 }
  for (const log of logs) {
    if (totals[log.category] !== undefined) {
      totals[log.category] += log.co2eKg
    }
  }
  return Object.entries(totals)
    .map(([category, co2eKg]) => ({ category, co2eKg }))
    .sort((a, b) => b.co2eKg - a.co2eKg)
}

export function tipsForCategories(ranked) {
  const tips = []
  for (const { category, co2eKg } of ranked) {
    if (co2eKg <= 0) continue
    const list = TIPS_BY_CATEGORY[category] || []
    if (list[0]) tips.push({ category, text: list[0] })
    if (list[1] && ranked[0]?.category === category) tips.push({ category, text: list[1] })
  }
  return tips.slice(0, 5)
}

/** Week boundaries Monday–Sunday (ISO week-ish): use local week by shifting Sunday */
export function startOfWeek(d) {
  const date = new Date(d)
  const day = date.getDay()
  const diff = (day === 0 ? -6 : 1) - day
  date.setDate(date.getDate() + diff)
  date.setHours(0, 0, 0, 0)
  return date
}

export function endOfWeek(start) {
  const e = new Date(start)
  e.setDate(e.getDate() + 7)
  return e
}

export function sumCo2InRange(logs, from, to) {
  let sum = 0
  for (const log of logs) {
    const t = new Date(log.loggedAt).getTime()
    if (t >= from.getTime() && t < to.getTime()) sum += log.co2eKg
  }
  return sum
}

export function weeklyGoalFromPreviousWeek(currentWeekTotal, lastWeekTotal) {
  if (lastWeekTotal <= 0) {
    return { targetKg: Math.max(0.1, currentWeekTotal * 0.9), basis: 'default' }
  }
  const targetKg = lastWeekTotal * 0.9
  return { targetKg, basis: 'ten_percent_below_last_week' }
}
