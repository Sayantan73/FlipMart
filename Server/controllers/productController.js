const mongoose = require('mongoose')
const Product = require('../models/Product')
const User = require('../models/User')

function serializeProduct(product) {
  return {
    id: product._id.toString(),
    name: product.name,
    image: product.image,
    price: product.price,
    oldPrice: product.oldPrice,
    badge: product.badge,
    rating: product.rating,
    category: product.category,
    section: product.section,
    stock: product.stock,
    active: product.active,
  }
}

function validateProduct(input) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { error: 'Product details are required.' }
  }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const image = typeof input.image === 'string' ? input.image.trim() : ''
  const category = typeof input.category === 'string' ? input.category.trim() : ''
  const section = input.section
  const price = Number(input.price)
  const stock = Number(input.stock)
  const rating = input.rating === undefined ? 4.8 : Number(input.rating)
  const oldPrice = input.oldPrice === '' || input.oldPrice === null || input.oldPrice === undefined
    ? undefined
    : Number(input.oldPrice)
  const badge = typeof input.badge === 'string' ? input.badge.trim() : ''

  if (!name || name.length > 120) return { error: 'Product name is required and must be 120 characters or fewer.' }
  if (!image || image.length > 1000) return { error: 'A product image or image ID is required.' }
  if (!category || category.length > 80) return { error: 'Category is required and must be 80 characters or fewer.' }
  if (!['featured', 'fashion', 'mens'].includes(section)) return { error: 'Choose a valid storefront section.' }
  if (!Number.isFinite(price) || price < 0) return { error: 'Price must be a non-negative number.' }
  if (oldPrice !== undefined && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
    return { error: 'Original price must be a non-negative number.' }
  }
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be a non-negative whole number.' }
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) return { error: 'Rating must be between 0 and 5.' }
  if (badge.length > 40) return { error: 'Badge must be 40 characters or fewer.' }
  if (typeof input.active !== 'boolean') return { error: 'Product visibility must be selected.' }

  return {
    value: {
      name,
      image,
      price,
      oldPrice,
      badge,
      rating,
      category,
      section,
      stock,
      active: input.active,
    },
  }
}

async function listPublicProducts(request, response, next) {
  try {
    const products = await Product.find({ active: true }).sort({ createdAt: 1 })
    return response.json({ products: products.map(serializeProduct) })
  } catch (error) {
    return next(error)
  }
}

async function listAdminProducts(request, response, next) {
  try {
    const products = await Product.find().sort({ updatedAt: -1 })
    return response.json({ products: products.map(serializeProduct) })
  } catch (error) {
    return next(error)
  }
}

async function listVendorProducts(request, response, next) {
  try {
    const products = await Product.find({ vendorId: request.user._id }).sort({ updatedAt: -1 })
    return response.json({ products: products.map(serializeProduct) })
  } catch (error) {
    return next(error)
  }
}

async function getAdminSummary(request, response, next) {
  try {
    const [totalProducts, activeProducts, lowStockProducts, customers] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ active: true, stock: { $lte: 5 } }),
      User.countDocuments({ role: 'customer' }),
    ])

    return response.json({
      stats: { totalProducts, activeProducts, lowStockProducts, customers },
    })
  } catch (error) {
    return next(error)
  }
}

async function createProduct(request, response, next) {
  const result = validateProduct(request.body)
  if (result.error) {
    return response.status(400).json({ message: result.error })
  }

  try {
    const product = await Product.create(result.value)
    return response.status(201).json({ product: serializeProduct(product) })
  } catch (error) {
    return next(error)
  }
}

async function createVendorProduct(request, response, next) {
  const result = validateProduct(request.body)
  if (result.error) {
    return response.status(400).json({ message: result.error })
  }

  try {
    const product = await Product.create({
      ...result.value,
      vendorId: request.user._id,
    })
    return response.status(201).json({ product: serializeProduct(product) })
  } catch (error) {
    return next(error)
  }
}

async function updateProduct(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid product ID.' })
  }

  const result = validateProduct(request.body)
  if (result.error) {
    return response.status(400).json({ message: result.error })
  }

  try {
    const product = await Product.findByIdAndUpdate(request.params.id, result.value, {
      returnDocument: 'after',
      runValidators: true,
    })
    if (!product) {
      return response.status(404).json({ message: 'Product not found.' })
    }

    return response.json({ product: serializeProduct(product) })
  } catch (error) {
    return next(error)
  }
}

async function deleteProduct(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Invalid product ID.' })
  }

  try {
    const product = await Product.findByIdAndDelete(request.params.id)
    if (!product) {
      return response.status(404).json({ message: 'Product not found.' })
    }

    return response.json({ message: 'Product deleted.' })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  listPublicProducts,
  listAdminProducts,
  listVendorProducts,
  getAdminSummary,
  createProduct,
  createVendorProduct,
  updateProduct,
  deleteProduct,
}
