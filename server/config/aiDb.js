/**
 * 数据库连接池（ai_tools 库）
 *
 * 配置优先读 AI_DB_*，回落到 DB_*；账号密码必须显式配置，见 config/db.js。
 */
const mysql = require('mysql2/promise')
const { readDbConfig } = require('./db')

const db = readDbConfig()

const pool = mysql.createPool({
  ...db,
  waitForConnections: true,
  queueLimit: 0,
  charset: 'utf8mb4',
  // 让 DATETIME 原样返回 'YYYY-MM-DD HH:mm:ss'，不走 JS Date，避免时区偏移
  dateStrings: true,
  timezone: process.env.DB_TIMEZONE || '+08:00',
})

module.exports = pool
