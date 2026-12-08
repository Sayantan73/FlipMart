const bcrypt = require('bcrypt')
const crypto = require('node:crypto')
const User = require('../models/User')
const Session = require('../models/Session')
const {
  clearSessionCookie,
  cookieName,
  cookieOptions,
  hashToken,
  sessionDurationMs,
} = require('../configs/session')

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

async function createSession(user, response) {
  const token = crypto.randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + sessionDurationMs)
  await Session.create({
    tokenHash: hashToken(token),
    userId: user._id,
    expiresAt,
  })

  response.cookie(cookieName, token, cookieOptions)
}

async function login(request, response, next) {
  const { email, password } = request.body || {}
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return response.status(400).json({ message: 'Email and password are required.' })
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ message: 'Invalid email or password.' })
    }

    await createSession(user, response)
    return response.json({ user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
}

async function register(request, response, next, role) {
  const { name, email, password } = request.body || {}
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!normalizedName || !normalizedEmail || typeof password !== 'string') {
    return response.status(400).json({ message: 'Name, email, and password are required.' })
  }
  if (normalizedName.length > 100) {
    return response.status(400).json({ message: 'Name must be 100 characters or fewer.' })
  }
  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return response.status(400).json({ message: 'Enter a valid email address.' })
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return response.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes.' })
  }

  try {
    if (await User.exists({ email: normalizedEmail })) {
      return response.status(409).json({ message: 'An account with this email already exists.' })
    }

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role,
    })

    await createSession(user, response)
    return response.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' })
    }
    return next(error)
  }
}

function signup(request, response, next) {
  return register(request, response, next, 'customer')
}

function vendorSignup(request, response, next) {
  return register(request, response, next, 'vendor')
}

async function currentUser(request, response) {
  return response.json({ user: publicUser(request.user) })
}

async function logout(request, response, next) {
  const cookie = request.headers.cookie || ''
  const token = cookie
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1)

  try {
    if (token) {
      let decodedToken
      try {
        decodedToken = decodeURIComponent(token)
      } catch {
        decodedToken = ''
      }
      if (decodedToken) {
        await Session.deleteOne({ tokenHash: hashToken(decodedToken) })
      }
    }

    clearSessionCookie(response)
    return response.json({ message: 'Signed out successfully.' })
  } catch (error) {
    return next(error)
  }
}

module.exports = { login, signup, vendorSignup, currentUser, logout }
