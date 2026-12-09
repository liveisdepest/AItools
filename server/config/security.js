/**
 * 安全配置校验
 *
 * 生产环境（NODE_ENV=production）下：
 *   - JWT_SECRET 必须显式配置，且至少 32 位，不能使用开发默认值；
 *   - CORS_ORIGIN 必须显式配置允许的前端来源，不允许 *。
 * 开发环境保留默认值，方便本地起服务。
 */
const DEV_JWT_SECRET = 'dev-only-secret-change-me'
const MIN_JWT_SECRET_LENGTH = 32

function isProduction () {
  return process.env.NODE_ENV === 'production'
}

function jwtSecret () {
  const configured = String(process.env.JWT_SECRET || '').trim()

  if (isProduction()) {
    if (!configured || configured === DEV_JWT_SECRET) {
      throw new Error('生产环境必须配置 JWT_SECRET（至少 32 位随机字符串）')
    }
    if (configured.length < MIN_JWT_SECRET_LENGTH) {
      throw new Error(`生产环境 JWT_SECRET 长度不能少于 ${MIN_JWT_SECRET_LENGTH} 位`)
    }
    return configured
  }

  return configured || DEV_JWT_SECRET
}

function corsOrigins () {
  const raw = String(process.env.CORS_ORIGIN || '').trim()

  if (!raw) {
    if (isProduction()) {
      throw new Error('生产环境必须配置 CORS_ORIGIN（允许的前端来源，多个用逗号分隔）')
    }
    return []
  }

  const origins = raw
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  if (isProduction() && origins.includes('*')) {
    throw new Error('生产环境 CORS_ORIGIN 不能使用 *，请逐个列出前端域名')
  }

  return origins
}

function assertSecurityConfig () {
  jwtSecret()
  corsOrigins()
}

module.exports = {
  DEV_JWT_SECRET,
  MIN_JWT_SECRET_LENGTH,
  isProduction,
  jwtSecret,
  corsOrigins,
  assertSecurityConfig,
}
