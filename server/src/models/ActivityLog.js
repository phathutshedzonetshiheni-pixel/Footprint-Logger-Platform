import mongoose from 'mongoose'

const CATEGORIES = ['food', 'transport', 'energy']

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true, enum: CATEGORIES },
    activityKey: { type: String, default: 'custom' },
    label: { type: String, required: true, trim: true },
    co2eKg: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 1, min: 0 },
    loggedAt: { type: Date, required: true, default: Date.now },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

activityLogSchema.index({ userId: 1, loggedAt: -1 })

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema)
export const ACTIVITY_CATEGORIES = CATEGORIES
