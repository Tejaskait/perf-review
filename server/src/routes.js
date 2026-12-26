import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User, Review, SKILLS } from './models.js'

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
const ML = process.env.ML_URL || 'http://127.0.0.1:5001'
export const REQUIRED = { communication: 4, technical: 4, leadership: 3, teamwork: 4, problemSolving: 4 }
const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }
export async function ml(path, body) {
  const r = await fetch(ML + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    .catch(() => fail(503, 'ML service is not running'))
  if (!r.ok) fail(502, 'ML service error')
  return r.json()
}
const session = u => ({ token: jwt.sign({ id: u.id }, SECRET, { expiresIn: '8h' }), user: { id: u.id, name: u.name, email: u.email, role: u.role } })
const auth = (...roles) => async (req, res, next) => {
  let id
  try { id = jwt.verify((req.headers.authorization || '').slice(7), SECRET).id } catch { fail(401, 'Please sign in') }
  req.user = await User.findById(id) || fail(401, 'Please sign in')
  if (roles.length && !roles.includes(req.user.role)) fail(403, 'Not allowed for your role')
  next()
}
// admin: anyone; manager: self + direct reports; employee: self
async function access(user, id) {
  const target = await User.findById(id) || fail(404, 'User not found')
  if (user.role === 'admin' || user.id === target.id || String(target.manager) === user.id) return target
  fail(403, 'Not allowed to view this person')
}
const r = Router()
r.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {}
  if (typeof password !== 'string' || password.length < 8) fail(400, 'Password needs at least 8 characters')
  const manager = await User.findOne({ role: 'manager' })
  res.status(201).json(session(await User.create({ name, email, password: await bcrypt.hash(password, 10), manager })))
})
r.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  const u = await User.findOne({ email: String(email).toLowerCase() }).select('+password')
  if (!u || !(await bcrypt.compare(String(password), u.password))) fail(401, 'Wrong email or password')
  res.json(session(u))
})
r.get('/users', auth(), async ({ user }, res) => {
  const q = user.role === 'admin' ? {} : user.role === 'manager' ? { $or: [{ _id: user.id }, { manager: user.id }] } : { _id: user.id }
  res.json(await User.find(q).sort('name'))
})
r.patch('/users/:id/role', auth('admin'), async (req, res) => {
  if (req.params.id === req.user.id) fail(400, 'You cannot change your own role')
  res.json(await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }))
})
r.post('/reviews', auth(), async (req, res) => {
  const { employee, period, skills = {}, feedback } = req.body || {}
  const target = await access(req.user, employee)
  const type = target.id === req.user.id ? 'self' : 'manager'
  const values = SKILLS.map(s => Number(skills[s]))
  const rating = +(values.reduce((a, b) => a + b, 0) / SKILLS.length).toFixed(2)
  const doc = new Review({ employee, period, skills, feedback, rating, type, author: req.user.id })
  await doc.validate()
  doc.sentiment = await ml('/sentiment', { text: feedback })
  res.status(201).json(await doc.save())
})
r.get('/analytics/:id', auth(), async (req, res) => {
  const target = await access(req.user, req.params.id)
  const reviews = await Review.find({ employee: target.id }).sort({ period: 1, createdAt: 1 }).populate('author', 'name')
  // manager reviews drive the scores; self reviews only count if there are none
  const managed = reviews.filter(x => x.type === 'manager')
  const basis = managed.length ? managed : reviews
  const periods = [...new Set(basis.map(x => x.period))]
  const mean = a => +(a.reduce((s, n) => s + n, 0) / a.length).toFixed(2)
  const history = periods.map(p => ({ period: p, rating: mean(basis.filter(x => x.period === p).map(x => x.rating)) }))
  const latest = basis.at(-1)
  const [trend, skills] = await Promise.all([
    ml('/trend', { ratings: history.map(h => h.rating) }),
    latest ? ml('/skills', { current: latest.skills.toObject(), required: REQUIRED }) : { gaps: [], recommendations: [] },
  ])
  res.json({ user: target, history, trend, ...skills, reviews: reviews.reverse() })
})
export default r
