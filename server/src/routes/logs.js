import { Router } from 'express'
import { body, param, query, validationResult } from 'express-validator'
import mongoose from 'mongoose'
import { ActivityLog, ACTIVITY_CATEGORIES } from '../models/ActivityLog.js'
import { authRequired } from '../middleware/auth.js'

const router = Router()
router.use(authRequired)

router.get(
  '/',
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  query('category').optional().isIn(ACTIVITY_CATEGORIES),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid query', details: errors.array() })
    }
    const q = { userId: req.userId }
    if (req.query.category) q.category = req.query.category
    if (req.query.from || req.query.to) {
      q.loggedAt = {}
      if (req.query.from) q.loggedAt.$gte = new Date(req.query.from)
      if (req.query.to) q.loggedAt.$lte = new Date(req.query.to)
    }
    const logs = await ActivityLog.find(q).sort({ loggedAt: -1 }).lean()
    res.json({
      logs: logs.map((l) => ({
        id: l._id,
        category: l.category,
        activityKey: l.activityKey,
        label: l.label,
        co2eKg: l.co2eKg,
        quantity: l.quantity,
        loggedAt: l.loggedAt,
        notes: l.notes,
      })),
    })
  }
)

router.post(
  '/',
  body('category').isIn(ACTIVITY_CATEGORIES),
  body('label').trim().notEmpty(),
  body('co2eKg').isFloat({ min: 0 }),
  body('activityKey').optional().trim(),
  body('quantity').optional().isFloat({ min: 0 }),
  body('loggedAt').optional().isISO8601(),
  body('notes').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input', details: errors.array() })
    }
    const doc = await ActivityLog.create({
      userId: req.userId,
      category: req.body.category,
      label: req.body.label,
      co2eKg: req.body.co2eKg,
      activityKey: req.body.activityKey || 'custom',
      quantity: req.body.quantity ?? 1,
      loggedAt: req.body.loggedAt ? new Date(req.body.loggedAt) : new Date(),
      notes: req.body.notes || '',
    })
    res.status(201).json({
      log: {
        id: doc._id,
        category: doc.category,
        activityKey: doc.activityKey,
        label: doc.label,
        co2eKg: doc.co2eKg,
        quantity: doc.quantity,
        loggedAt: doc.loggedAt,
        notes: doc.notes,
      },
    })
  }
)

router.post(
  '/bulk',
  body('logs').isArray({ min: 1 }),
  body('logs.*.category').isIn(ACTIVITY_CATEGORIES),
  body('logs.*.label').trim().notEmpty(),
  body('logs.*.co2eKg').isFloat({ min: 0 }),
  body('logs.*.activityKey').optional().trim(),
  body('logs.*.quantity').optional().isFloat({ min: 0 }),
  body('logs.*.loggedAt').optional().isISO8601(),
  body('logs.*.notes').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input', details: errors.array() })
    }
    const userId = new mongoose.Types.ObjectId(req.userId)
    const docs = req.body.logs.map((l) => ({
      userId,
      category: l.category,
      label: l.label,
      co2eKg: l.co2eKg,
      activityKey: l.activityKey || 'custom',
      quantity: l.quantity ?? 1,
      loggedAt: l.loggedAt ? new Date(l.loggedAt) : new Date(),
      notes: l.notes || '',
    }))
    const inserted = await ActivityLog.insertMany(docs)
    res.status(201).json({
      count: inserted.length,
      logs: inserted.map((doc) => ({
        id: doc._id,
        category: doc.category,
        activityKey: doc.activityKey,
        label: doc.label,
        co2eKg: doc.co2eKg,
        quantity: doc.quantity,
        loggedAt: doc.loggedAt,
        notes: doc.notes,
      })),
    })
  }
)

router.patch(
  '/:id',
  param('id').isMongoId(),
  body('label').optional().trim().notEmpty(),
  body('co2eKg').optional().isFloat({ min: 0 }),
  body('category').optional().isIn(ACTIVITY_CATEGORIES),
  body('quantity').optional().isFloat({ min: 0 }),
  body('loggedAt').optional().isISO8601(),
  body('notes').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input', details: errors.array() })
    }
    const log = await ActivityLog.findOne({ _id: req.params.id, userId: req.userId })
    if (!log) return res.status(404).json({ error: 'Log not found' })
    const allowed = ['label', 'co2eKg', 'category', 'quantity', 'loggedAt', 'notes']
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === 'loggedAt') log.loggedAt = new Date(req.body.loggedAt)
        else log[key] = req.body[key]
      }
    }
    await log.save()
    res.json({
      log: {
        id: log._id,
        category: log.category,
        activityKey: log.activityKey,
        label: log.label,
        co2eKg: log.co2eKg,
        quantity: log.quantity,
        loggedAt: log.loggedAt,
        notes: log.notes,
      },
    })
  }
)

router.delete('/:id', param('id').isMongoId(), async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Invalid id', details: errors.array() })
  }
  const result = await ActivityLog.deleteOne({ _id: req.params.id, userId: req.userId })
  if (result.deletedCount === 0) return res.status(404).json({ error: 'Log not found' })
  res.json({ ok: true })
})

export default router
