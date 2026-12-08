require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../configs/db')
const User = require('../models/User')

async function promoteAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!email) {
    throw new Error('Set ADMIN_EMAIL to the existing account that should become an administrator.')
  }

  await connectDB()
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' })
  if (!user) {
    throw new Error('No account exists for ADMIN_EMAIL. Sign up first, then promote that account.')
  }

  console.log(`Administrator access granted to ${user.email}.`)
}

promoteAdmin()
  .catch((error) => {
    console.error('Unable to promote administrator:', error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
