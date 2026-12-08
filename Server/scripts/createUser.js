require('dotenv').config()

const bcrypt = require('bcrypt')
const connectDB = require('../configs/db')
const User = require('../models/User')
const mongoose = require('mongoose')

async function createUser() {
  const name = process.env.NEW_USER_NAME?.trim()
  const email = process.env.NEW_USER_EMAIL?.trim().toLowerCase()
  const password = process.env.NEW_USER_PASSWORD

  if (!name || !email || !password) {
    throw new Error('Set NEW_USER_NAME, NEW_USER_EMAIL, and NEW_USER_PASSWORD to create an account.')
  }
  if (name.length > 100) {
    throw new Error('NEW_USER_NAME must be 100 characters or fewer.')
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('NEW_USER_EMAIL must be a valid email address.')
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('NEW_USER_PASSWORD must be at least 8 characters and no more than 72 bytes.')
  }

  await connectDB()
  if (await User.exists({ email })) {
    throw new Error('A user with that email already exists.')
  }

  await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
  })
  console.log(`Created account for ${email}.`)
}

createUser()
  .catch((error) => {
    console.error('Unable to create user:', error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
