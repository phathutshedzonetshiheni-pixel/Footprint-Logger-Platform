import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { body, validationResult } from 'express-validator'
import { User } from '../models/User.js'
import { authRequired } from '../middleware/auth.js'

const router = Router()

const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  })
}

router.post(
  '/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input', details: errors.array() })
    }
    const { email, password, name } = req.body
    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' })
    }
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({ email, passwordHash, name: name || '' })
    const token = signToken(user)
    res.cookie('token', token, cookieOpts)
    res.status(201).json({
      user: { id: user._id, email: user.email, name: user.name },
    })
  }
)

router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input', details: errors.array() })
    }
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    const token = signToken(user)
    res.cookie('token', token, cookieOpts)
    res.json({
      user: { id: user._id, email: user.email, name: user.name },
    })
  }
)

router.post('/logout', (req, res) => {
  res.clearCookie('token', { ...cookieOpts, maxAge: 0 })
  res.json({ ok: true })
})

router.get('/me', authRequired, async (req, res) => {
  const user = await User.findById(req.userId).select('email name')
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({ user: { id: user._id, email: user.email, name: user.name } })
})

export default router
