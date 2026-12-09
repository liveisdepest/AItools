/**
 * 受保护的管理员创建命令（只能在服务器本机执行）
 *
 *   npm run admin:create -- --username admin --email admin@example.com
 *   npm run admin:create -- --username admin --email admin@example.com --reset-password
 *   npm run admin:create -- --username someone --promote
 *   npm run admin:create -- --username admin --email admin@example.com --dry-run
 *
 * 保护方式：
 *   - 不注册任何 HTTP 路由，公网无法调用；
 *   - 需要能读到 server/.env 里的数据库凭据；
 *   - 提升已有普通用户必须显式 --promote，重置密码必须显式 --reset-password。
 *
 * 密码优先读 ADMIN_PASSWORD；没有则随机生成，并且只打印一次。
 * 不建议用 --password，因为会留在 shell 历史里。
 */
require('../config/loadEnv')()

const mysql = require('mysql2/promise')
const { readDbConfig } = require('../config/db')
const { upsertAdmin, generatePassword } = require('./admin-account')

const args = process.argv.slice(2)

function readOption (name) {
  const index = args.indexOf(name)
  if (index === -1) return undefined
  const value = args[index + 1]
  if (!value || value.startsWith('--')) return ''
  return value
}

function hasFlag (name) {
  return args.includes(name)
}

const HELP = `
用法：npm run admin:create -- [选项]

  --username <name>    管理员用户名；默认取 ADMIN_USERNAME，否则 admin
  --email <email>      管理员邮箱；必填，也可用 ADMIN_EMAIL
  --promote            允许把已存在的普通用户提升为管理员
  --reset-password     重置已存在管理员的密码
  --password <pass>    密码（不推荐，会留在命令历史）；默认取 ADMIN_PASSWORD
  --dry-run            只检查，不写数据库
  -h, --help           显示帮助

说明：
  管理员只能通过本命令或 npm run db:init 的 ADMIN_* 配置创建，
  公开注册接口永远不会产生管理员。
`.trim()

async function main () {
  if (hasFlag('--help') || hasFlag('-h')) {
    console.log(HELP)
    return
  }

  const username = (readOption('--username') || process.env.ADMIN_USERNAME || 'admin').trim()
  const email = (readOption('--email') || process.env.ADMIN_EMAIL || '').trim()
  const promote = hasFlag('--promote')
  const resetPassword = hasFlag('--reset-password')
  const dryRun = hasFlag('--dry-run')
  const passwordFromArg = readOption('--password')

  if (!email) {
    console.error('❌ 缺少邮箱：--email admin@example.com（或设置 ADMIN_EMAIL）')
    process.exitCode = 1
    return
  }

  let password = passwordFromArg || process.env.ADMIN_PASSWORD || ''
  let generated = false
  if (!password) {
    password = generatePassword()
    generated = true
  }

  if (passwordFromArg) {
    console.warn('⚠️  通过 --password 传密码会留在命令历史里，建议改用 ADMIN_PASSWORD 环境变量')
  }

  const { connectionLimit, ...dbConfig } = readDbConfig()
  const conn = await mysql.createConnection({
    ...dbConfig,
    charset: 'utf8mb4',
  })

  try {
    const result = await upsertAdmin(conn, {
      username,
      email,
      password,
      promote,
      resetPassword,
      dryRun,
    })

    if (!result.ok) {
      console.error(`❌ ${result.error}`)
      process.exitCode = 1
      return
    }

    const prefix = result.dryRun ? '🔎 [预演] ' : '✅ '
    const messages = {
      created: '管理员已创建',
      promoted: '已提升为管理员（密码保持不变）',
      'password-reset': '管理员密码已重置',
      unchanged: '管理员已存在，未做修改',
    }
    console.log(`${prefix}${messages[result.action]}：${result.user.username} <${result.user.email}>`)

    if (result.action === 'unchanged') {
      console.log('   如需重置密码，加 --reset-password')
    }

    if (generated && !result.dryRun && (result.action === 'created' || result.action === 'password-reset')) {
      console.log('')
      console.log('🔑 本次生成的随机密码（只显示这一次，请立即保存）：')
      console.log(`   ${password}`)
    }

    if (result.dryRun) {
      console.log('   以上为预演，未写入数据库；去掉 --dry-run 正式执行。')
    }
  } finally {
    await conn.end()
  }
}

main().catch((err) => {
  console.error('❌ 执行失败:', err.message)
  console.error('   检查 MySQL 是否启动、server/.env 里的数据库账号密码是否正确')
  process.exitCode = 1
})
