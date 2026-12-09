/**
 * 极简内存限流
 *
 * 单进程内存足够；多实例部署时应换成 Redis。
 * 支持两种窗口：
 *   - consumeWindow：固定窗口（登录、注册、AI 突发调用）
 *   - consumeDaily：按自然日计数（智能体每日额度）
 */
const buckets = new Map()
const MAX_BUCKETS = 20000

function cleanup (now) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
  // 还没过期但数量过多时，按插入顺序淘汰最旧的
  if (buckets.size > MAX_BUCKETS) {
    let overflow = buckets.size - MAX_BUCKETS
    for (const key of buckets.keys()) {
      if (overflow <= 0) break
      buckets.delete(key)
      overflow -= 1
    }
  }
}

function hit (key, limit, windowMs) {
  const now = Date.now()
  let bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs }
    buckets.set(key, bucket)
  }

  bucket.count += 1
  if (buckets.size > MAX_BUCKETS) cleanup(now)

  return {
    allowed: bucket.count <= limit,
    used: bucket.count,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    resetAt: bucket.resetAt,
  }
}

function consumeWindow (key, limit, windowMs) {
  return hit(key, limit, windowMs)
}

function localDayKey (date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function consumeDaily (key, limit) {
  const now = new Date()
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  return hit(`daily:${key}|${localDayKey(now)}`, limit, end.getTime() - now.getTime())
}

// 兼容旧调用
const consume = consumeDaily

module.exports = { consume, consumeWindow, consumeDaily }
