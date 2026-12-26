import mongoose from 'mongoose'
const { Schema, model } = mongoose
export const SKILLS = ['communication', 'technical', 'leadership', 'teamwork', 'problemSolving']
const scores = Object.fromEntries(SKILLS.map(s => [s, { type: Number, min: 1, max: 5, required: true }]))
export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'manager', 'employee'], default: 'employee' },
  manager: { type: Schema.Types.ObjectId, ref: 'User' },
}))
export const Review = model('Review', new Schema({
  employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['manager', 'self'] },
  period: { type: String, required: true, match: /^\d{4}-Q[1-4]$/ },
  skills: scores,
  rating: Number,
  feedback: { type: String, required: true, maxlength: 3000 },
  sentiment: { score: Number, label: String, strengths: [String], concerns: [String] },
}, { timestamps: true }))
