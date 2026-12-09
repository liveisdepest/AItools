const express = require('express')
const router = express.Router()
const controller = require('../controllers/agentController')
const { optionalAuth, requireAuth, requireAdmin } = require('../middleware/auth')
const { rateLimit } = require('../middleware/rateLimit')

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  key: (req) => `agent-upload:${req.user?.id || req.ip}`,
  message: '上传过于频繁，请稍后再试',
})

router.get('/', controller.list)

// 创建智能体会写公开内容并消耗模型额度，只允许管理员操作
router.post('/', requireAdmin, controller.create)
// 上传文件是普通登录用户使用「读文件 / 看图片」的前提，按用户记录所有权
router.post('/files', requireAuth, uploadLimiter, controller.uploadSingle, controller.upload)

router.get('/:slug', optionalAuth, controller.detail)

// 运行允许匿名，但匿名额度更低，见 controller 里的限流
router.post('/:slug/run', optionalAuth, controller.run)

module.exports = router
