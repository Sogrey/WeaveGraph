<template>
  <div class="left-panel" v-if="leftPanelVisible">
    <div class="panel-header">
      <span class="panel-title">节点库</span>
      <button class="close-btn" @click="toggleLeftPanel">×</button>
    </div>

    <div class="panel-content">
      <div class="node-category" v-for="(nodes, category) in nodeCategories" :key="category">
        <div class="category-header">
          <span>{{ category }}</span>
        </div>
        <div class="node-list">
          <div
            class="node-item"
            v-for="node in nodes"
            :key="node.type"
            @dragstart="onDragStart($event, node)"
            draggable="true"
          >
            <div class="node-icon" :style="{ backgroundColor: getNodeColor(node) }"></div>
            <span>{{ node.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useBlueprintStore } from '../../stores/blueprint'
import { getNodeTypeColor } from '../../config/blueprint'

const { leftPanelVisible, toggleLeftPanel } = useBlueprintStore()

const nodeCategories = {
  '事件节点': [
    { type: 'event_begin', name: 'Begin', nodeType: 'event' },
    { type: 'event_tick', name: 'Tick', nodeType: 'event' },
  ],
  '流程控制': [
    { type: 'flow_branch', name: 'Branch', nodeType: 'flow' },
    { type: 'flow_for_loop', name: 'For Loop', nodeType: 'flow' },
    { type: 'flow_sequence', name: 'Sequence', nodeType: 'flow' },
  ],
  '运算': [
    { type: 'math_add', name: 'Add (+)', nodeType: 'operator' },
    { type: 'math_subtract', name: 'Subtract (-)', nodeType: 'operator' },
    { type: 'math_multiply', name: 'Multiply (*)', nodeType: 'operator' },
    { type: 'math_divide', name: 'Divide (/)', nodeType: 'operator' },
    { type: 'convert_number_to_string', name: 'Number → String', nodeType: 'operator' },
    { type: 'convert_string_to_number', name: 'String → Number', nodeType: 'operator' },
    { type: 'convert_boolean_to_string', name: 'Boolean → String', nodeType: 'operator' },
    { type: 'convert_string_to_boolean', name: 'String → Boolean', nodeType: 'operator' },
    { type: 'convert_number_to_boolean', name: 'Number → Boolean', nodeType: 'operator' },
    { type: 'convert_boolean_to_number', name: 'Boolean → Number', nodeType: 'operator' },
  ],
  '变量': [
    { type: 'var_get', name: 'Get Variable', nodeType: 'variable' },
    { type: 'var_set', name: 'Set Variable', nodeType: 'variable' },
  ],
  '常用': [
    { type: 'print', name: 'Print', nodeType: 'common' },
    { type: 'return', name: 'Return', nodeType: 'common' },
  ]
}

// 获取节点颜色（使用全局配置）
function getNodeColor(node: any): string {
  return getNodeTypeColor(node.nodeType || 'default')
}

function onDragStart(event: DragEvent, node: any) {
  if (event.dataTransfer) {
    event.dataTransfer.setData('nodeType', JSON.stringify(node))
  }
}
</script>

<style scoped>
.left-panel {
  width: 260px;
  background: var(--panel-bg);
  border-right: 1px solid var(--border-color);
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

.node-category {
  border-bottom: 1px solid var(--border-color);
}

.category-header {
  padding: 10px 16px;
  background: var(--category-bg);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.node-list {
  padding: 8px;
}

.node-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  margin: 4px 0;
  background: var(--node-bg);
  border-radius: 4px;
  cursor: grab;
  transition: all 0.2s;
}

.node-item:hover {
  background: var(--node-hover-bg);
}

.node-icon {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  margin-right: 10px;
}

.node-item span {
  font-size: 13px;
  color: var(--text-primary);
}
</style>
