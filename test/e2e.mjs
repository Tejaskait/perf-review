// Run while `npm run dev` is up. Exercises every API feature and role rule.
import assert from 'node:assert/strict'
const B = process.env.API || 'http://127.0.0.1:5000/api'
const call = async (url, token, body, method) => {
  const r = await fetch(B + url, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: body && JSON.stringify(body) })
  return { status: r.status, data: await r.json() }
}
const login = async e => (await call('/auth/login', '', { email: e + '@demo.com', password: 'Password123' })).data
const ok = (name, cond) => { assert.ok(cond, name); console.log('PASS', name) }
const [a, m, e] = [await login('admin'), await login('manager'), await login('employee')]
ok('login for all roles', a.token && m.token && e.token)
ok('wrong password rejected', (await call('/auth/login', '', { email: 'admin@demo.com', password: 'nope' })).status === 401)
ok('no token rejected', (await call('/users', '')).status === 401)
const reg = await call('/auth/register', '', { name: 'New', email: `n${Date.now()}@demo.com`, password: 'Password123', role: 'admin' })
ok('register cannot self-assign admin', reg.status === 201 && reg.data.user.role === 'employee')
ok('employee sees only self', (await call('/users', e.token)).data.length === 1)
ok('employee blocked from others', (await call('/analytics/' + m.user.id, e.token)).status === 403)
const skills = { communication: 2, technical: 3, leadership: 1, teamwork: 4, problemSolving: 3 }
const body = { employee: reg.data.user.id, period: '2026-Q4', skills, feedback: 'Excellent teamwork. However, planning is terrible.' }
const rv = await call('/reviews', m.token, body)
ok('manager review saved with sentiment', rv.status === 201 && rv.data.sentiment.strengths.length && rv.data.sentiment.concerns.length)
ok('invalid score rejected', (await call('/reviews', m.token, { ...body, skills: { ...skills, technical: 9 } })).status === 400)
const an = (await call('/analytics/' + e.user.id, m.token)).data
ok('trend prediction', an.trend.direction === 'improving' && an.trend.predicted > 4)
const gap = (await call('/analytics/' + reg.data.user.id, a.token)).data
ok('skill gaps and recommendations', gap.gaps.length && gap.recommendations.length)
ok('only admin changes roles', (await call(`/users/${reg.data.user.id}/role`, m.token, { role: 'manager' }, 'PATCH')).status === 403)
ok('admin changes role', (await call(`/users/${reg.data.user.id}/role`, a.token, { role: 'manager' }, 'PATCH')).data.role === 'manager')
