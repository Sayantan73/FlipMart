require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../configs/db')
const initialProducts = require('../configs/initialProducts')
const Product = require('../models/Product')

async function seedProducts() {
  await connectDB()

  if (await Product.exists({})) {
    console.log('Products already exist; no seed data was added.')
    return
  }

  await Product.insertMany(initialProducts)
  console.log(`Added ${initialProducts.length} starter products.`)
}

seedProducts()
  .catch((error) => {
    console.error('Unable to seed products:', error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
