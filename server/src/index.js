import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import logsRoutes from './routes/logs.js'
import statsRoutes from './routes/stats.js'
import insightsRoutes from './routes/insights.js'

const PORT = Number(process.env.PORT) || 5000
const allowedOrigins = (process.env.CLIENT_ORIGIN ||
  'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is required. Copy server/.env.example to server/.env and set it.')
  process.exit(1)
}
if (!process.env.MONGODB_URI) {
  console.error(
    'MONGODB_URI is required. Copy server/.env.example to server/.env and set your MongoDB connection string.'
  )
  process.exit(1)
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
} catch (err) {
  const uri = process.env.MONGODB_URI
  const localish = /127\.0\.0\.1|localhost/i.test(uri)
  const refused =
    err?.message?.includes('ECONNREFUSED') ||
    String(err?.cause?.message || '').includes('ECONNREFUSED')

  console.error('\nCould not connect to MongoDB.')
  if (refused && localish) {
    console.error(
      'Your MONGODB_URI points at local MongoDB, but nothing is accepting connections (port 27017).\n' +
        'Pick one:\n' +
        '  • Install/start MongoDB Community (Windows Service), or\n' +
        '  • Docker: docker run -d --name mongo -p 27017:27017 mongo:latest\n' +
        '  • Or use MongoDB Atlas: create a cluster, copy the SRV URI into server/.env as MONGODB_URI\n' +
        '(See README Prerequisites / Quick start.)\n'
    )
  } else {
    console.error('Check MONGODB_URI in server/.env, Atlas IP allowlist, and database user/password.\n')
  }
  console.error(err.message || err)
  process.exit(1)
}

const app = express()

app.set('trust proxy', 1)

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true)
      if (allowedOrigins.includes(origin)) return cb(null, true)
      cb(null, false)
    },
    credentials: true,
  })
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/insights', insightsRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Server error' })
})

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`)
})
