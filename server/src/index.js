import express from 'express'
import mongoose from 'mongoose'
import { mkdirSync } from 'node:fs'
import routes from './routes.js'
import { seed } from './seed.js'

let uri = process.env.MONGO_URI
if (!uri) { // no MongoDB install needed: runs a local one, data kept in server/.data
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  mkdirSync('.data', { recursive: true })
  uri = (await MongoMemoryServer.create({ instance: { dbPath: '.data', storageEngine: 'wiredTiger' } })).getUri('perf')
}
await mongoose.connect(uri)
await seed()
const app = express()
app.use(express.json())
app.use('/api', routes)
app.use((err, req, res, next) => {
  const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : err.code === 11000 ? 409 : err.status || 500
  res.status(status).json({ error: err.code === 11000 ? 'Email already registered' : err.message })
})
app.listen(process.env.PORT || 5000, () => console.log('API ready on :' + (process.env.PORT || 5000)))
