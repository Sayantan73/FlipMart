require('dotenv').config()

const express = require('express')
const connectDB = require('./configs/db')
const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const adminRoutes = require('./routes/adminRoutes')
const vendorRoutes = require('./routes/vendorRoutes')

const app = express()
const port = Number(process.env.PORT) || 5000
const configuredOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
const defaultOrigins = ['https://flip-mart-b769.vercel.app']
if (process.env.NODE_ENV !== 'production') {
  defaultOrigins.push('http://localhost:5173')
}
const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins])

function isAllowedOrigin(origin) {
  if (allowedOrigins.has(origin)) return true
  if (process.env.NODE_ENV !== 'development') return false

  try {
    const url = new URL(origin)
    return url.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
      Boolean(url.port)
  } catch {
    return false
  }
}

app.disable('x-powered-by')
app.use((request, response, next) => {
  const origin = request.get('Origin')
  if (origin && !isAllowedOrigin(origin)) {
    return response.status(403).json({ message: 'This origin is not allowed.' })
  }

  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Access-Control-Allow-Credentials', 'true')
    response.setHeader('Vary', 'Origin')
  }

  if (request.method === 'OPTIONS') {
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return response.sendStatus(204)
  }

  return next()
})
app.use(express.json({ limit: '10kb' }))
app.get('/', (request, response) => response.json({
  name: 'Flipmart API',
  status: 'ok',
  health: '/api/health',
}))
app.get('/api/health', async (request, response, next) => {
  try {
    await connectDB()
    return response.json({ status: 'ok' })
  } catch (error) {
    return next(error)
  }
})
app.use('/api', async (request, response, next) => {
  try {
    await connectDB()
    return next()
  } catch (error) {
    return next(error)
  }
})
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/vendor', vendorRoutes)
app.use((request, response) => response.status(404).json({ message: 'Route not found.' }))
app.use((error, request, response, next) => {
  if (response.headersSent) return next(error)

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ message: 'Request body must be valid JSON.' })
  }

  if (
    error.message === 'MONGODB_URI is required to start the authentication API.' ||
    error.name === 'MongooseServerSelectionError'
  ) {
    console.error('Database connection unavailable:', error.message)
    return response.status(503).json({
      message: 'Database is unavailable. Check the backend MONGODB_URI configuration and database network access.',
    })
  }

  console.error('Authentication API error:', error)
  return response.status(500).json({ message: 'An unexpected server error occurred.' })
})

async function start() {
  await connectDB()
  app.listen(port, () => console.log(`Authentication API listening on port ${port}.`))
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start the authentication API:', error.message)
    process.exitCode = 1
  })
}

module.exports = app