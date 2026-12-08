const Session = require('../models/Session')
const { clearSessionCookie, cookieName, hashToken } = require('../configs/session')

function readCookie(request, name) {
  const cookies = (request.headers.cookie || '').split(';')
  const cookie = cookies.find((item) => item.trim().startsWith(`${name}=`))
  if (!cookie) return null

  try {
    return decodeURIComponent(cookie.trim().slice(name.length + 1))
  } catch {
    return null
  }
}

async function requireAuth(request, response, next) {
  const token = readCookie(request, cookieName)
  if (!token) {
    return response.status(401).json({ message: 'Please sign in to continue.' })
  }

  try {
    const session = await Session.findOne({
      tokenHash: hashToken(token),
      expiresAt: { $gt: new Date() },
    }).populate('userId', 'name email role')

    if (!session || !session.userId) {
      clearSessionCookie(response)
      return response.status(401).json({ message: 'Please sign in to continue.' })
    }

    request.user = session.userId
    return next()
  } catch (error) {
    return next(error)
  }
}

module.exports = requireAuth
