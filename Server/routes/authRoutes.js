const express = require('express')
const { login, signup, vendorSignup, currentUser, logout } = require('../controllers/authController')
const requireAuth = require('../middleware/requireAuth')

const router = express.Router()

router.post('/login', login)
router.post('/signup', signup)
router.post('/vendor/signup', vendorSignup)
router.get('/me', requireAuth, currentUser)
router.post('/logout', logout)

module.exports = router
