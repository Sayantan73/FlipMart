const crypto = require('node:crypto')

const cookieName = 'flipmart_session'
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000
const sameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()
const secure = process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true'

if (!['strict', 'lax', 'none'].includes(sameSite)) {
  throw new Error('COOKIE_SAME_SITE must be strict, lax, or none.')
}
if (sameSite === 'none' && !secure) {
  throw new Error('COOKIE_SAME_SITE=none requires NODE_ENV=production or COOKIE_SECURE=true.')
}

const cookieOptions = {
  httpOnly: true,
  secure,
  sameSite,
  path: '/',
  maxAge: sessionDurationMs,
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function clearSessionCookie(response) {
  response.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined })
}

module.exports = {
  cookieName,
  cookieOptions,
  clearSessionCookie,
  hashToken,
  sessionDurationMs,
}
