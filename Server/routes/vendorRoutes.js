const express = require('express')
const { listVendorProducts, createVendorProduct } = require('../controllers/productController')
const requireAuth = require('../middleware/requireAuth')
const requireVendor = require('../middleware/requireVendor')

const router = express.Router()

router.use(requireAuth, requireVendor)
router.get('/products', listVendorProducts)
router.post('/products', createVendorProduct)

module.exports = router
