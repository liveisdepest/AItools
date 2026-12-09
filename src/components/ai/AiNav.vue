<template>
  <aside class="ai-sidebar">
    <router-link to="/ai" class="ai-sidebar-brand">
      <span class="ai-brand-dot"></span>
      <span class="ai-sidebar-brand-text">
        <strong>AI Toolbox</strong>
        <small>AI TOOL DIRECTORY</small>
      </span>
    </router-link>

    <div class="ai-side-label">导航</div>

    <nav class="ai-side-nav">
      <router-link
        to="/ai/tools"
        class="ai-side-link"
        :class="{ active: isActive('/ai/tools') }"
      >
        <svg class="ai-side-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.6" />
          <rect x="14" y="3" width="7" height="7" rx="1.6" />
          <rect x="3" y="14" width="7" height="7" rx="1.6" />
          <rect x="14" y="14" width="7" height="7" rx="1.6" />
        </svg>
        <span>AI 工具</span>
      </router-link>

      <router-link
        to="/ai/agents"
        class="ai-side-link"
        :class="{ active: isActive('/ai/agents') }"
      >
        <svg class="ai-side-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="4" y="7" width="16" height="12" rx="3" />
          <path d="M12 7V3.5" />
          <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none" />
          <path d="M9.5 16.5h5" />
        </svg>
        <span>智能体</span>
      </router-link>

      <router-link
        to="/ai/mcp"
        class="ai-side-link"
        :class="{ active: isActive('/ai/mcp') }"
      >
        <svg class="ai-side-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 7V3M15 7V3" />
          <path d="M7 7h10v4a5 5 0 0 1-10 0V7Z" />
          <path d="M12 16v4.5" />
        </svg>
        <span>MCP 服务</span>
      </router-link>
    </nav>

    <div class="ai-side-bottom">
      <router-link
        to="/ai/me"
        class="ai-side-link"
        :class="{ active: isActive('/ai/me') }"
      >
        <svg class="ai-side-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7" />
        </svg>
        <span>我的</span>
        <small v-if="user" class="ai-side-user">{{ user.username }}</small>
      </router-link>
    </div>
  </aside>

  <header class="ai-nav">
    <div class="ai-nav-inner">
      <router-link to="/ai" class="ai-brand ai-brand--top">
        <span class="ai-brand-dot"></span>
        AI Toolbox
      </router-link>

      <nav class="ai-links ai-links--mobile">
        <router-link to="/ai/tools" :class="{ active: isActive('/ai/tools') }">AI 工具</router-link>
        <router-link to="/ai/agents" :class="{ active: isActive('/ai/agents') }">智能体</router-link>
        <router-link to="/ai/mcp" :class="{ active: isActive('/ai/mcp') }">MCP 服务</router-link>
      </nav>

      <form class="ai-search-mini" @submit.prevent="submit">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input v-model="keyword" type="text" placeholder="搜索 AI 工具…" aria-label="搜索 AI 工具" />
      </form>

      <div class="ai-nav-actions">
        <template v-if="user">
          <router-link to="/ai/me" class="ai-nav-user">{{ user.username }}</router-link>
          <button type="button" class="ai-btn ai-btn--ghost ai-btn--sm" @click="logout">退出</button>
        </template>
        <router-link v-else to="/login" class="ai-btn ai-btn--primary ai-btn--sm">登录</router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function isActive (path) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

const keyword = ref('')
const user = ref(null)

function loadUser () {
  try {
    const raw = localStorage.getItem('user')
    user.value = raw ? JSON.parse(raw) : null
  } catch {
    user.value = null
  }
}

function logout () {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  user.value = null
  router.push('/login')
}

function submit () {
  const q = keyword.value.trim()
  router.push({ path: '/ai/tools', query: q ? { q } : {} })
}

// 地址栏里的关键词变化时同步到输入框（比如从首页大搜索框跳过来）
watch(
  () => route.query.q,
  (value) => {
    if (typeof value === 'string' && value !== keyword.value) keyword.value = value
  }
)

onMounted(() => {
  loadUser()
  if (typeof route.query.q === 'string') keyword.value = route.query.q
  window.addEventListener('storage', loadUser)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', loadUser)
})
</script>
