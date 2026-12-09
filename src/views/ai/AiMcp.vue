<template>
  <div class="ai-page">
    <AiNav />

    <main class="ai-shell">
      <section class="ai-page-head">
        <div class="ai-page-head-row">
          <div>
            <router-link v-if="isPicker" to="/ai/agents/new" class="ai-back-link">
              ← 返回创建智能体
            </router-link>
            <h1 class="ai-page-title">{{ isPicker ? '选择 MCP 服务' : 'MCP 服务' }}</h1>
            <p class="ai-page-sub">
              {{ isPicker
                ? '勾选这个智能体要用的 MCP 服务，完成后回到创建页继续填写。'
                : '给智能体接上外部工具。MCP 负责提供工具，智能体负责决定什么时候调用。' }}
            </p>
          </div>
          <button v-if="!isPicker" class="ai-btn ai-btn--primary ai-btn--sm" @click="notReady">
            ＋ 添加 MCP
          </button>
        </div>
      </section>

      <div class="ai-banner ai-banner--muted">
        结构预览：MCP 的创建、鉴权与运行时调用尚未接入后端，下面展示的是示例服务。
      </div>

      <div class="ai-mcp-toolbar">
        <div class="ai-filter-row">
          <span class="ai-filter-label">类型</span>
          <button
            v-for="option in MCP_TYPES"
            :key="option.value"
            class="ai-chip"
            :class="{ 'is-active': type === option.value }"
            @click="type = option.value"
          >
            {{ option.label }}
          </button>
        </div>
        <button v-if="isPicker" class="ai-btn ai-btn--ghost ai-btn--sm" @click="notReady">
          ＋ 新建 MCP
        </button>
      </div>

      <div class="ai-mcp-grid">
        <div
          v-for="mcp in filtered"
          :key="mcp.id"
          class="ai-mcp-card"
          :class="{ 'is-selected': isSelected(mcp.id), 'is-pickable': isPicker }"
          :role="isPicker ? 'button' : null"
          :tabindex="isPicker ? 0 : null"
          :aria-pressed="isPicker ? isSelected(mcp.id) : null"
          @click="isPicker && toggle(mcp.id)"
          @keydown.enter.prevent="isPicker && toggle(mcp.id)"
          @keydown.space.prevent="isPicker && toggle(mcp.id)"
        >
          <div class="ai-mcp-card-top">
            <span class="ai-mcp-icon">{{ mcp.icon }}</span>
            <span class="ai-mcp-type">{{ mcpTypeLabel(mcp.type) }}</span>
          </div>

          <h3>{{ mcp.name }}</h3>
          <p>{{ mcp.description }}</p>

          <div class="ai-mcp-foot">
            <span>{{ mcp.tools.length ? `${mcp.tools.length} 个工具` : '自定义配置' }}</span>
            <span v-if="isPicker" class="ai-mcp-check">
              {{ isSelected(mcp.id) ? '✓ 已选' : '选择' }}
            </span>
            <span v-else class="ai-mcp-state">示例服务</span>
          </div>
        </div>
      </div>

      <div v-if="isPicker" class="ai-mcp-actionbar">
        <span>已选 <b>{{ selected.length }}</b> 个 MCP 服务</span>
        <div class="ai-mcp-actions">
          <button class="ai-btn ai-btn--ghost ai-btn--sm" @click="cancel">取消</button>
          <button class="ai-btn ai-btn--primary ai-btn--sm" @click="finish">
            {{ selected.length ? '完成选择' : '不添加，返回' }}
          </button>
        </div>
      </div>
    </main>

    <footer class="ai-footer">
      AI Toolbox · MCP 工具由外部服务提供，请自行确认权限与数据范围
    </footer>
  </div>
</template>

<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AiNav from '../../components/ai/AiNav.vue'
import {
  MCP_TYPES,
  MCP_STORAGE_KEY,
  demoMcpServers,
  mcpTypeLabel,
} from '../../data/mcp.js'
import '../../assets/ai.css'

const route = useRoute()
const router = useRouter()
const showToast = inject('showToast', () => {})

const type = ref('all')
const selected = ref([])

const isPicker = computed(() => route.query.mode === 'picker')

const filtered = computed(() => {
  if (type.value === 'all') return demoMcpServers
  return demoMcpServers.filter((mcp) => mcp.type === type.value)
})

function isSelected (id) {
  return selected.value.includes(id)
}

function toggle (id) {
  if (!isPicker.value) return
  const index = selected.value.indexOf(id)
  if (index >= 0) selected.value.splice(index, 1)
  else selected.value.push(id)
}

function notReady () {
  showToast('MCP 配置向导将在下一阶段接入')
}

function finish () {
  sessionStorage.setItem(MCP_STORAGE_KEY, JSON.stringify(selected.value))
  router.push('/ai/agents/new')
}

function cancel () {
  router.push('/ai/agents/new')
}

onMounted(() => {
  document.title = isPicker.value ? '选择 MCP 服务 · AI Toolbox' : 'MCP 服务 · AI Toolbox'

  if (isPicker.value) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(MCP_STORAGE_KEY) || '[]')
      if (Array.isArray(saved)) {
        selected.value = saved.filter((id) => demoMcpServers.some((mcp) => mcp.id === id))
      }
    } catch {
      selected.value = []
    }
  }
})
</script>
