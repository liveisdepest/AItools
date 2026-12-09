<template>
  <div class="ai-page">
    <AiNav />

    <main class="ai-shell">
      <section class="ai-page-head">
        <h1 class="ai-page-title">我的</h1>
        <p class="ai-page-sub">查看账号状态、身份权限和快捷入口。</p>
      </section>

      <div v-if="loading && !user" class="ai-me-skeleton">
        <div class="ai-skeleton" style="height: 120px"></div>
        <div class="ai-skeleton" style="height: 160px"></div>
      </div>

      <div v-else-if="error && !user" class="ai-empty">
        <span class="emoji">🔐</span>
        <h3>没能读取账号信息</h3>
        <p>{{ error }}</p>
        <button class="ai-btn ai-btn--ghost ai-btn--sm" style="margin-top: 14px" @click="load">重试</button>
      </div>

      <template v-else>
        <section class="ai-me-head">
          <div class="ai-me-avatar">{{ initial }}</div>
          <div class="ai-me-meta">
            <h2>{{ user.username }}</h2>
            <p>{{ user.email || '未绑定邮箱' }}</p>
            <span class="ai-me-role" :class="{ 'is-admin': isAdmin }">{{ roleLabel }}</span>
          </div>
          <button class="ai-btn ai-btn--ghost ai-btn--sm" @click="logout">退出登录</button>
        </section>

        <section class="ai-me-grid">
          <div class="ai-me-card">
            <span class="ai-me-label">账号状态</span>
            <strong class="ai-me-status"><i class="ai-me-dot"></i>正常</strong>
          </div>
          <div class="ai-me-card">
            <span class="ai-me-label">登录状态</span>
            <strong class="ai-me-status"><i class="ai-me-dot"></i>已登录</strong>
          </div>
          <div class="ai-me-card">
            <span class="ai-me-label">账号角色</span>
            <strong>{{ roleLabel }}</strong>
          </div>
          <div class="ai-me-card">
            <span class="ai-me-label">注册时间</span>
            <strong>{{ joinedAt }}</strong>
          </div>
        </section>

        <section class="ai-me-panel">
          <div class="ai-section-head">
            <h2>快捷入口</h2>
          </div>
          <div class="ai-me-links">
            <router-link to="/ai/agents" class="ai-me-link">
              <span>🤖</span>
              <span><strong>智能体</strong><small>查看和运行已有智能体</small></span>
            </router-link>
            <router-link to="/ai/mcp" class="ai-me-link">
              <span>🔌</span>
              <span><strong>MCP 服务</strong><small>管理智能体可用的外部工具</small></span>
            </router-link>
            <router-link v-if="isAdmin" to="/ai/agents/new" class="ai-me-link">
              <span>＋</span>
              <span><strong>创建智能体</strong><small>管理员可创建并发布</small></span>
            </router-link>
          </div>
        </section>

        <section class="ai-me-panel">
          <div class="ai-section-head">
            <h2>账号设置</h2>
            <span class="ai-me-soon">待接入</span>
          </div>
          <p class="ai-form-hint">修改资料、修改密码和登录设备管理会在下一阶段接入。</p>
        </section>
      </template>
    </main>

    <footer class="ai-footer">
      AI Toolbox · 账号状态与权限以后端配置为准
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AiNav from '../../components/ai/AiNav.vue'
import { meApi, clearSession, currentUser } from '../../api/auth.js'
import '../../assets/ai.css'

const router = useRouter()

const user = ref(currentUser() || {})
const loading = ref(!user.value.username)
const error = ref('')

const isAdmin = computed(() => user.value.role === 'admin')
const roleLabel = computed(() => (isAdmin.value ? '管理员' : '普通用户'))
const initial = computed(() => {
  const first = String(user.value.username || '').trim().slice(0, 1).toUpperCase()
  return /^[A-Z0-9\u4e00-\u9fa5]$/.test(first) ? first : '我'
})

const joinedAt = computed(() => {
  if (!user.value.createdAt) return '—'
  const date = new Date(String(user.value.createdAt).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('zh-CN')
})

async function load () {
  loading.value = true
  error.value = ''
  try {
    const res = await meApi()
    if (res.code !== 200) throw new Error(res.message || '接口返回异常')
    user.value = res.data.user
  } catch (err) {
    error.value = err.response?.data?.message || '账号信息读取失败，请重新登录'
    if (!user.value?.username) user.value = {}
  } finally {
    loading.value = false
  }
}

function logout () {
  clearSession()
  router.push('/login')
}

onMounted(() => {
  document.title = '我的 · AI Toolbox'
  load()
})
</script>
