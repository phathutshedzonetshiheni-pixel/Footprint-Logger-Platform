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
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set')
}
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required')
  process.exit(1)
}

await mongoose.connect(process.env.MONGODB_URI)

const app = express()

app.set('trust proxy', 1)

app.use(
  cors({
    origin: CLIENT_ORIGIN,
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
