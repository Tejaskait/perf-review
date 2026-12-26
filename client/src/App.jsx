import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { api, logout } from './store'

const SKILLS = ['communication', 'technical', 'leadership', 'teamwork', 'problemSolving']
const nice = s => s.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())
const tone = { positive: 'text-teal-700', negative: 'text-rose-700', neutral: 'text-slate-500' }

function Login() {
  const dispatch = useDispatch()
  const [signup, setSignup] = useState(false)
  const submit = e => {
    e.preventDefault()
    dispatch(api({ url: signup ? '/auth/register' : '/auth/login', body: Object.fromEntries(new FormData(e.target)) }))
  }
  return <section className="mx-auto mt-16 max-w-sm">
    <h2>{signup ? 'Create account' : 'Sign in'}</h2>
    <form onSubmit={submit} className="space-y-3">
      {signup && <input name="name" placeholder="Full name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={8} required />
      <button className="w-full">{signup ? 'Create account' : 'Sign in'}</button>
    </form>
    <button className="mt-3 !bg-transparent !px-0 !text-teal-800 underline" onClick={() => setSignup(!signup)}>{signup ? 'I have an account' : 'Create an account'}</button>
  </section>
}

function Trend({ history, trend }) {
  const all = [...history.map(h => h.rating), ...(trend.predicted ? [trend.predicted] : [])]
  const x = i => 30 + i * (340 / Math.max(1, all.length - 1)), y = v => 130 - (v - 1) * 28
  return <section>
    <h2>Performance trend: {trend.direction}</h2>
    {all.length ? <svg viewBox="0 0 400 155" className="w-full" role="img" aria-label="Rating by quarter">
      {all.map((v, i) => <g key={i}>
        {i > 0 && <line x1={x(i - 1)} y1={y(all[i - 1])} x2={x(i)} y2={y(v)} stroke="#115e59" strokeWidth="2" strokeDasharray={i === history.length ? '5' : ''} />}
        <circle cx={x(i)} cy={y(v)} r="4" fill="#115e59" />
        <text x={x(i)} y={y(v) - 9} fontSize="11" textAnchor="middle">{v}</text>
        <text x={x(i)} y="150" fontSize="10" textAnchor="middle">{history[i]?.period || 'Forecast'}</text>
      </g>)}
    </svg> : <p>No reviews yet. Submit the first one below.</p>}
  </section>
}

function ReviewForm({ employee, onSaved }) {
  const dispatch = useDispatch()
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    const form = e.target, f = new FormData(form)
    setBusy(true)
    const res = await dispatch(api({ url: '/reviews', body: { employee, period: f.get('period'), feedback: f.get('feedback'),
      skills: Object.fromEntries(SKILLS.map(s => [s, +f.get(s)])) } }))
    setBusy(false)
    if (!res.error) { form.reset(); onSaved() }
  }
  return <section><h2>Add feedback</h2>
    <form onSubmit={submit} className="space-y-3">
      <label className="block">Quarter<input name="period" defaultValue="2026-Q4" pattern="\d{4}-Q[1-4]" required /></label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{SKILLS.map(s => <label key={s} className="text-sm">{nice(s)}
        <select name={s} defaultValue="3">{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></label>)}</div>
      <textarea name="feedback" rows="3" placeholder="What went well, and what should improve?" required />
      <button disabled={busy}>Save feedback</button>
    </form></section>
}

function Dashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(s => s.app)
  const [users, setUsers] = useState([])
  const [id, setId] = useState(user.id)
  const [data, setData] = useState(null)
  const loadUsers = () => dispatch(api({ url: '/users' })).then(r => r.payload && setUsers(r.payload))
  const load = () => dispatch(api({ url: '/analytics/' + id })).then(r => r.payload && setData(r.payload))
  useEffect(() => { loadUsers() }, [])
  useEffect(() => { setData(null); load() }, [id])
  const setRole = async role => { await dispatch(api({ url: `/users/${id}/role`, method: 'PATCH', body: { role } })); loadUsers(); load() }
  return <div className="space-y-4">
    {users.length > 1 && <label className="block max-w-sm">Person
      <select value={id} onChange={e => setId(e.target.value)}>{users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}</select></label>}
    {user.role === 'admin' && id !== user.id && data && <label className="block max-w-sm">Role
      <select value={data.user.role} onChange={e => setRole(e.target.value)}><option>employee</option><option>manager</option><option>admin</option></select></label>}
    {data && <>
      <div className="grid gap-4 md:grid-cols-2">
        <Trend {...data} />
        <section><h2>Skill gaps</h2>
          {data.gaps.length ? data.gaps.map(g => <div key={g.skill} className="mb-2">{nice(g.skill)}: {g.current} of {g.required}
            <div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-amber-500" style={{ width: `${g.current / g.required * 100}%` }} /></div></div>)
            : <p>No gaps recorded.</p>}
        </section>
      </div>
      {data.recommendations.length > 0 && <section><h2>Recommended learning</h2>
        <ul className="list-disc pl-5">{data.recommendations.map(r => <li key={r.course}>{r.course} ({nice(r.skill)}, {r.priority} priority)</li>)}</ul></section>}
      <ReviewForm employee={id} onSaved={load} />
      <section><h2>Feedback history</h2>{data.reviews.map(r => <article key={r._id} className="border-t border-slate-200 py-3">
        <p className="font-medium">{r.period}, {r.type} review by {r.author?.name}: {r.rating}/5 <span className={tone[r.sentiment?.label]}>{r.sentiment?.label}</span></p>
        <p>{r.feedback}</p>
        {r.sentiment?.strengths.length > 0 && <p className="text-sm text-teal-700">Strengths: {r.sentiment.strengths.join(' / ')}</p>}
        {r.sentiment?.concerns.length > 0 && <p className="text-sm text-rose-700">Concerns: {r.sentiment.concerns.join(' / ')}</p>}
      </article>)}</section>
    </>}
  </div>
}

export default function App() {
  const dispatch = useDispatch()
  const { user, error } = useSelector(s => s.app)
  return <main className="mx-auto max-w-4xl p-4">
    <header className="mb-4 flex items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-teal-900">Performance reviews</h1>
      {user && <button onClick={() => dispatch(logout())}>Sign out {user.name}</button>}
    </header>
    {error && <p role="alert" className="mb-3 rounded bg-rose-100 p-3 text-rose-800">{error}</p>}
    {user ? <Dashboard key={user.id} /> : <Login />}
  </main>
}
