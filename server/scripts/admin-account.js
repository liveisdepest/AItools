/**
 * 管理员账号的唯一创建逻辑。
 *
 * 只允许两个服务器端入口调用：
 *   1. scripts/init-db.js       数据库初始化时按 .env 里的 ADMIN_* 创建
 *   2. scripts/create-admin.js  本机管理命令 npm run admin:create
 *
 * 公开注册接口永远只写 role=user，不会、也不应该调用这里。
 * 这样管理员权限既不依赖"第一个注册的人"，也不暴露成 HTTP 接口。
 */
const bcrypt = require('bcryptjs')
const crypto = require('crypto')

const USERNAME_RE = /^[\w\u4e00-\u9fa5-]{3,32}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8
const BCRYPT_ROUNDS = 10

function normalizeUsername (value) {
  return String(value || '').trim()
}

function normalizeEmail (value) {
  return String(value || '').trim().toLowerCase()
}

/** 生成 20 位 URL 安全随机密码，方便复制到密码管理器 */
function generatePassword () {
  return crypto.randomBytes(15).toString('base64url')
}

async function findUser (conn, username, email) {
  const [rows] = await conn.query(
    'SELECT id, username, email, role FROM users WHERE username = ? OR email = ? LIMIT 1',
    [username, email]
  )
  return rows[0] || null
}

/**
 * 创建管理员，或用显式参数提升已有用户。
 *
 * @param {import('mysql2/promise').Connection} conn
 * @param {object} options
 * @param {string} options.username
 * @param {string} options.email
 * @param {string} [options.password]       创建或重置密码时必填，至少 8 位
 * @param {boolean} [options.promote]       已存在的普通用户是否允许提升
 * @param {boolean} [options.resetPassword] 已存在的管理员是否重置密码
 * @param {boolean} [options.dryRun]        只检查，不写库
 * @returns {Promise<{ok:true, action:string, user:object, dryRun?:boolean}|{ok:false, error:string}>}
 */
async function upsertAdmin (conn, options = {}) {
  const username = normalizeUsername(options.username)
  const email = normalizeEmail(options.email)
  const password = String(options.password || '')
  const promote = Boolean(options.promote)
  const resetPassword = Boolean(options.resetPassword)
  const dryRun = Boolean(options.dryRun)

  if (!conn) return { ok: false, error: '缺少数据库连接' }
  if (!USERNAME_RE.test(username)) {
    return { ok: false, error: '用户名 3-32 位，支持中英文、数字、下划线和短横线' }
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: '邮箱格式不正确' }
  }

  const existing = await findUser(conn, username, email)

  // 新建：用户名和邮箱都不能被占用
  if (!existing) {
    if (password.length < MIN_PASSWORD_LENGTH) {
      return { ok: false, error: `密码至少 ${MIN_PASSWORD_LENGTH} 位` }
    }
    if (dryRun) {
      return { ok: true, action: 'created', dryRun: true, user: { username, email, role: 'admin' } }
    }
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const [result] = await conn.query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES (?, ?, ?, 'admin')`,
      [username, email, passwordHash]
    )
    return { ok: true, action: 'created', user: { id: result.insertId, username, email, role: 'admin' } }
  }

  if (existing.username.toLowerCase() !== username.toLowerCase()) {
    return { ok: false, error: `邮箱 ${email} 已被用户 ${existing.username} 使用` }
  }
  if (normalizeEmail(existing.email) !== email) {
    return { ok: false, error: `用户 ${username} 已存在，但邮箱是 ${existing.email}；请使用原邮箱` }
  }

  // 已是管理员：默认不改任何东西，只有显式 --reset-password 才重置密码
  if (existing.role === 'admin') {
    if (!resetPassword) return { ok: true, action: 'unchanged', user: existing }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return { ok: false, error: `密码至少 ${MIN_PASSWORD_LENGTH} 位` }
    }
    if (dryRun) return { ok: true, action: 'password-reset', dryRun: true, user: existing }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    await conn.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, existing.id])
    return { ok: true, action: 'password-reset', user: existing }
  }

  // 普通用户：必须显式 --promote，避免误把注册用户提权
  if (!promote) {
    return { ok: false, error: `用户 ${username} 已存在但不是管理员；确认要提升请加 --promote` }
  }
  if (dryRun) {
    return { ok: true, action: 'promoted', dryRun: true, user: { ...existing, role: 'admin' } }
  }

  if (resetPassword) {
    if (password.length < MIN_PASSWORD_LENGTH) {
      return { ok: false, error: `密码至少 ${MIN_PASSWORD_LENGTH} 位` }
    }
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    await conn.query(
      "UPDATE users SET role = 'admin', password_hash = ? WHERE id = ?",
      [passwordHash, existing.id]
    )
  } else {
    await conn.query("UPDATE users SET role = 'admin' WHERE id = ?", [existing.id])
  }

  return { ok: true, action: 'promoted', user: { ...existing, role: 'admin' } }
}

/**
 * db:init 使用：三项 ADMIN_* 都配置才执行，且默认不提升已有普通用户。
 * 返回 { skipped: 'not-configured' | 'incomplete' } 或 upsertAdmin 的结果。
 */
async function ensureAdminFromEnv (conn, options = {}) {
  const username = normalizeUsername(process.env.ADMIN_USERNAME)
  const email = normalizeEmail(process.env.ADMIN_EMAIL)
  const password = String(process.env.ADMIN_PASSWORD || '')

  if (!username && !email && !password) return { skipped: 'not-configured' }
  if (!username || !email || !password) return { skipped: 'incomplete' }

  return upsertAdmin(conn, {
    username,
    email,
    password,
    promote: options.promote === true,
    resetPassword: false,
  })
}

module.exports = {
  USERNAME_RE,
  EMAIL_RE,
  MIN_PASSWORD_LENGTH,
  generatePassword,
  upsertAdmin,
  ensureAdminFromEnv,
}
