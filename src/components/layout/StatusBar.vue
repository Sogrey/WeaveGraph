<template>
  <div class="status-bar">
    <div class="status-left">
      <span class="status-item">
        <span class="status-icon">{{ compilationStatus.icon }}</span>
        <span class="status-text">{{ compilationStatus.text }}</span>
      </span>
      <span class="status-divider"></span>
      <span class="status-item">
        节点: {{ nodeCount }} | 连接: {{ connectionCount }}
      </span>
    </div>

    <div class="status-center">
      <span v-if="lastCompileTime" class="status-item">
        编译耗时: {{ lastCompileTime }}ms
      </span>
    </div>

    <div class="status-right">
      <span class="status-item">
        缩放: {{ zoomLevel.toFixed(0) }}%
      </span>
      <span class="status-divider"></span>
      <span class="status-item">
        {{ cursorPosition }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useBlueprintStore } from '@/stores/blueprint'

const blueprintStore = useBlueprintStore()

const nodeCount = computed(() => blueprintStore.nodes.length)
const connectionCount = computed(() => blueprintStore.edges.length)
const zoomLevel = computed(() => (blueprintStore.viewport?.zoom || 1) * 100)
const lastCompileTime = computed(() => blueprintStore.lastCompileTime)

const cursorPosition = computed(() => {
  const pos = blueprintStore.cursorPosition
  if (pos) {
    return `X: ${Math.round(pos.x)} Y: ${Math.round(pos.y)}`
  }
  return ''
})

const compilationStatus = computed(() => {
  const status = blueprintStore.compilationStatus
  switch (status) {
    case 'idle':
      return { icon: '✅', text: '就绪' }
    case 'compiling':
      return { icon: '⏳', text: '编译中...' }
    case 'success':
      return { icon: '✅', text: '编译成功' }
    case 'error':
      return { icon: '❌', text: '编译失败' }
    default:
      return { icon: '✅', text: '就绪' }
  }
})
</script>

<style scoped>
.status-bar {
  height: 32px;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.status-left,
.status-center,
.status-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-icon {
  font-size: 14px;
}

.status-text {
  color: var(--text-secondary);
}

.status-divider {
  width: 1px;
  height: 12px;
  background: var(--border-color);
}
</style>
