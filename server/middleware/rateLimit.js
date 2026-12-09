/**
 * 限流中间件：固定窗口，按调用方提供的 key 计数。
 */
const { consumeWindow } = require('../utils/rateLimit')

function rateLimit ({ windowMs, max, key, message }) {
  return (req, res, next) => {
    const bucketKey = typeof key === 'function' ? key(req) : req.ip
    const result = consumeWindow(String(bucketKey || req.ip), max, windowMs)

    res.set('X-RateLimit-Limit', String(max))
    res.set('X-RateLimit-Remaining', String(result.remaining))

    if (!result.allowed) {
      res.set('Retry-After', String(result.retryAfter))
      const text = typeof message === 'function' ? message(req, result) : message
      return res.status(429).json({
        code: 429,
        message: text || '请求过于频繁，请稍后再试',
        data: null,
      })
    }

    next()
  }
}

module.exports = { rateLimit }
