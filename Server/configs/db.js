const mongoose = require('mongoose')

let connectionPromise

async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the authentication API.')
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri)
      .then(() => {
        console.log('Connected to MongoDB.')
        return mongoose.connection
      })
      .finally(() => {
        connectionPromise = undefined
      })
  }

  return connectionPromise
}

module.exports = connectDB
