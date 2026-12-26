import bcrypt from 'bcryptjs'
import { User, Review, SKILLS } from './models.js'
import { ml } from './routes.js'

export async function seed() {
  if (await User.exists({})) return
  const password = await bcrypt.hash('Password123', 10)
  const add = (name, email, role, manager) => User.create({ name, email, role, manager, password })
  await add('Asha Admin', 'admin@demo.com', 'admin')
  const m = await add('Manoj Manager', 'manager@demo.com', 'manager')
  const people = [
    [await add('Esha Employee', 'employee@demo.com', 'employee', m), [2, 3, 4]],
    [await add('Ravi Kumar', 'ravi@demo.com', 'employee', m), [4, 3, 2]],
  ]
  const text = { 2: 'Missed deadlines and communication was poor. However, shows a good attitude.',
    3: 'Solid and reliable work. Great teamwork, but documentation is weak.',
    4: 'Excellent delivery and helpful mentoring. The team loves working together.' }
  for (const [u, levels] of people) for (const [i, n] of levels.entries()) {
    const skills = Object.fromEntries(SKILLS.map(s => [s, s === 'leadership' ? Math.max(1, n - 1) : n]))
    const rating = SKILLS.reduce((a, s) => a + skills[s], 0) / SKILLS.length
    // if the ML service is still starting, retry briefly
    let sentiment
    for (let t = 0; !sentiment; t++) {
      try { sentiment = await ml('/sentiment', { text: text[n] }) }
      catch (e) { if (t > 60) throw e; await new Promise(r => setTimeout(r, 1000)) }
    }
    await Review.create({ employee: u, author: m, type: 'manager', period: `2026-Q${i + 1}`, skills, rating, feedback: text[n], sentiment })
  }
}
