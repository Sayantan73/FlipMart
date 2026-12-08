const express = require('express')
const {
  listAdminProducts,
  getAdminSummary,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController')
const requireAuth = require('../middleware/requireAuth')
const requireAdmin = require('../middleware/requireAdmin')

const router = express.Router()

router.use(requireAuth, requireAdmin)
router.get('/summary', getAdminSummary)
router.get('/products', listAdminProducts)
router.post('/products', createProduct)
router.put('/products/:id', updateProduct)
router.delete('/products/:id', deleteProduct)

module.exports = router
