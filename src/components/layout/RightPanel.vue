<template>
  <div class="right-panel" v-if="rightPanelVisible">
    <div class="panel-header">
      <span class="panel-title">属性</span>
      <button class="close-btn" @click="toggleRightPanel">×</button>
    </div>

    <div class="panel-content">
      <div class="empty-state">
        <p>选择节点以查看属性</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useBlueprintStore } from '../../stores/blueprint'

const { rightPanelVisible, toggleRightPanel } = useBlueprintStore()
</script>

<style scoped>
.right-panel {
  width: 280px;
  background: var(--panel-bg);
  border-left: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--panel-header-bg);
  border-bottom: 1px solid var(--border-color);
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: var(--text-primary);
}

.panel-content {
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  font-size: 14px;
}
</style>
