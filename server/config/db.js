/**
 * 数据库连接配置
 *
 * 账号和密码必须显式写在 server/.env 里，不再回落到 root / 123456。
 * 生产环境还会拒绝 root 账号和 123456 密码。
 */
const { isProduction } = require('./security')

function readDbConfig () {
  const user = String(process.env.AI_DB_USER ?? process.env.DB_USER ?? '').trim()
  const password = process.env.AI_DB_PASSWORD ?? process.env.DB_PASSWORD

  if (!user) {
    throw new Error('缺少 AI_DB_USER：请在 server/.env 配置数据库账号，不再使用 root 默认值')
  }
  if (password === undefined || password === null) {
    throw new Error('缺少 AI_DB_PASSWORD：请在 server/.env 配置数据库密码，不再使用 123456 默认值')
  }
  if (isProduction() && user.toLowerCase() === 'root') {
    throw new Error('生产环境禁止使用 root 数据库账号，请创建专用账号')
  }
  if (isProduction() && String(password) === '123456') {
    throw new Error('生产环境禁止使用 123456 作为数据库密码')
  }

  return {
    host: process.env.AI_DB_HOST || process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.AI_DB_PORT || process.env.DB_PORT || 3306),
    user,
    password,
    database: process.env.AI_DB_NAME || 'ai_tools',
    connectionLimit: Number(process.env.AI_DB_CONNECTION_LIMIT || 10),
  }
}

module.exports = { readDbConfig }
