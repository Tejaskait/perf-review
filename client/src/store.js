import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit'

export const api = createAsyncThunk('api', async ({ url, body, method }, { getState, dispatch }) => {
  const { token } = getState().app
  const res = await fetch('/api' + url, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({ error: 'Server is not reachable' }))
  if (res.status === 401 && token) dispatch(logout())
  if (!res.ok) throw new Error(data.error)
  if (data.token) dispatch(signedIn(data))
  return data
})
const saved = JSON.parse(localStorage.getItem('session') || 'null')
const initial = { token: saved?.token, user: saved?.user, error: null }
const slice = createSlice({
  name: 'app', initialState: initial,
  reducers: {
    signedIn: (s, { payload }) => { s.token = payload.token; s.user = payload.user; localStorage.setItem('session', JSON.stringify(payload)) },
    logout: () => { localStorage.removeItem('session'); return { error: null } },
  },
  extraReducers: b => b
    .addCase(api.pending, s => { s.error = null })
    .addCase(api.rejected, (s, a) => { s.error = a.error.message }),
})
export const { signedIn, logout } = slice.actions
export const store = configureStore({ reducer: { app: slice.reducer } })
