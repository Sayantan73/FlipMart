const mongoose = require('mongoose')

async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the authentication API.')
  }

  await mongoose.connect(uri)
  console.log('Connected to MongoDB.')
}

module.exports = connectDB
