const express = require('express')
const router = express.Router()
const controller = require('../controllers/authController')
const { requireAuth } = require('../middleware/auth')
const { rateLimit } = require('../middleware/rateLimit')

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  key: (req) => {
    const account = String(req.body?.account || req.body?.username || '').trim().toLowerCase()
    return `login:${req.ip}:${account}`
  },
  message: (req, result) => `登录尝试过于频繁，请 ${Math.ceil(result.retryAfter / 60)} 分钟后再试`,
})

const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  key: (req) => `login-ip:${req.ip}`,
  message: '登录尝试过于频繁，请稍后再试',
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  key: (req) => `register:${req.ip}`,
  message: '注册过于频繁，请稍后再试',
})

router.post('/register', registerLimiter, controller.register)
router.post('/login', loginIpLimiter, loginLimiter, controller.login)
router.get('/me', requireAuth, controller.me)

module.exports = router
