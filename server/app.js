// 必须在读取 process.env 的模块之前执行
require('./config/loadEnv')()

const express = require('express')
const cors = require('cors')
const { assertSecurityConfig, corsOrigins, isProduction } = require('./config/security')
const { readDbConfig } = require('./config/db')

// 生产环境缺 JWT_SECRET / CORS_ORIGIN / 数据库账号密码时直接拒绝启动
try {
  assertSecurityConfig()
  readDbConfig()
} catch (err) {
  console.error(`❌ 启动配置错误：${err.message}`)
  process.exit(1)
}

const app = express()
const PORT = process.env.PORT || 8080

// 反向代理后取真实 IP，用于限流；默认不信任代理
if (process.env.TRUST_PROXY) {
  const value = process.env.TRUST_PROXY
  if (value === 'true') app.set('trust proxy', true)
  else if (value === 'false') app.set('trust proxy', false)
  else app.set('trust proxy', /^\d+$/.test(value) ? Number(value) : value)
}

app.disable('x-powered-by')

const allowedOrigins = corsOrigins()
const allowAllOrigins = !isProduction() && allowedOrigins.length === 0

app.use(
  cors({
    origin (origin, callback) {
      // 同源请求、curl、服务端调用没有 Origin，直接放行
      if (!origin) return callback(null, true)
      if (allowAllOrigins || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(null, false)
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-Id'],
    maxAge: 86400,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 路由（数据全部在 ai_tools 库，见 config/aiDb.js）
app.use('/api/auth', require('./routes/auth'))
app.use('/api/tools', require('./routes/tools'))
app.use('/api/categories', require('./routes/categories'))
app.use('/api/agents', require('./routes/agents'))
app.use('/api', require('./routes/health'))

// 全局错误处理
app.use((err, req, res, next) => {
  console.error(err)
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500
  res.status(status).json({
    code: status,
    message: status === 500 ? '服务器内部错误' : err.message,
  })
})

app.listen(PORT, () => {
  console.log(`🚀 后端已启动: http://localhost:${PORT}`)
  if (!process.env.JWT_SECRET) {
    console.warn('⚠️  未设置 JWT_SECRET，正在使用开发默认值；上线前务必在 .env 里配置')
  }
})
