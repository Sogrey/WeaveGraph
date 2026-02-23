<template>
  <div 
    :class="['blueprint-node', `node-${nodeType}`, { 'node-selected': selected }]"
    :style="nodeStyle"
    @click="$emit('nodeClick', $event)"
  >
    <!-- 节点头部 -->
    <div class="node-header" :style="headerStyle">
      <span class="node-title">{{ displayName }}</span>
    </div>

    <!-- 节点主体 -->
    <div class="node-body">
      <!-- 输入端点 -->
      <div class="node-pins node-inputs">
        <template v-for="input in sortedInputs" :key="input.id">
          <!-- 执行流 Pin -->
          <div
            v-if="input.type === 'execution'"
            class="pin-container pin-input pin-exec"
            :class="{ 'pin-connected': isPinConnected(input.id, 'input') }"
          >
            <Handle
              :id="input.id"
              type="target"
              :position="Position.Left"
              class="handle-left exec-handle"
              :style="{ transform: HANDLE_CONFIG.leftTransform }"
            >
              <svg :width="parseInt(PIN_CONFIG.execSize.width)" :height="parseInt(PIN_CONFIG.execSize.height)" viewBox="0 0 14 14" class="pin-svg">
                <polygon 
                  points="3,3 11,7 3,11"
                  :fill="isPinConnected(input.id, 'input') ? getDataTypeColor('exec') : 'none'"
                  :stroke="getDataTypeColor('exec')"
                  :stroke-width="parseInt(PIN_CONFIG.borderWidth)"
                />
              </svg>
            </Handle>
            <span class="pin-label">{{ input.name }}</span>
          </div>
          
          <!-- 数据 Pin -->
          <div
            v-else
            class="pin-container pin-input pin-data"
            :class="{ 'pin-connected': isPinConnected(input.id, 'input') }"
          >
            <Handle
              :id="input.id"
              type="target"
              :position="Position.Left"
              class="handle-left data-handle"
              :style="getDataPinStyle(input.dataType, isPinConnected(input.id, 'input'))"
            />
            <span class="pin-label">{{ input.name }}</span>
          </div>
        </template>
      </div>

      <!-- 节点内容区域 -->
      <div class="node-content">
        <!-- 可以在这里添加节点特定的内容 -->
      </div>

      <!-- 输出端点 -->
      <div class="node-pins node-outputs">
        <template v-for="output in sortedOutputs" :key="output.id">
          <!-- 执行流 Pin -->
          <div
            v-if="output.type === 'execution'"
            class="pin-container pin-output pin-exec"
            :class="{ 'pin-connected': isPinConnected(output.id, 'output') }"
          >
            <span class="pin-label">{{ output.name }}</span>
            <Handle
              :id="output.id"
              type="source"
              :position="Position.Right"
              class="handle-right exec-handle"
              :style="{ transform: HANDLE_CONFIG.rightTransform }"
            >
              <svg :width="parseInt(PIN_CONFIG.execSize.width)" :height="parseInt(PIN_CONFIG.execSize.height)" viewBox="0 0 14 14" class="pin-svg">
                <polygon 
                  points="3,3 11,7 3,11"
                  :fill="isPinConnected(output.id, 'output') ? getDataTypeColor('exec') : 'none'"
                  :stroke="getDataTypeColor('exec')"
                  :stroke-width="parseInt(PIN_CONFIG.borderWidth)"
                />
              </svg>
            </Handle>
          </div>
          
          <!-- 数据 Pin -->
          <div
            v-else
            class="pin-container pin-output pin-data"
            :class="{ 'pin-connected': isPinConnected(output.id, 'output') }"
          >
            <span class="pin-label">{{ output.name }}</span>
            <Handle
              :id="output.id"
              type="source"
              :position="Position.Right"
              class="handle-right data-handle"
              :style="getDataPinStyleForOutput(output.dataType, isPinConnected(output.id, 'output'))"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { useBlueprintStore } from '@/stores/blueprint'
import {
  getNodeTypeColor,
  getDataTypeColor,
  NODE_CONFIG,
  PIN_CONFIG,
  HANDLE_CONFIG
} from '@/config/blueprint'

// 获取 blueprint store
const blueprintStore = useBlueprintStore()

// 定义 props
const props = defineProps<{
  data: {
    name: string
    nodeType: string
    inputs: any[]
    outputs: any[]
    label?: string
  }
  selected?: boolean
  id?: string
}>()

// 定义 emits
const emit = defineEmits(['nodeClick'])

// 从 props 中提取节点属性
const nodeType = computed(() => props.data.nodeType || 'default')
const displayName = computed(() => props.data.label || props.data.name)
const inputs = computed(() => props.data.inputs || [])
const outputs = computed(() => props.data.outputs || [])

// 计算节点样式
const nodeStyle = computed(() => ({
  backgroundColor: NODE_CONFIG.backgroundColor,
  borderColor: NODE_CONFIG.borderColor,
  borderRadius: NODE_CONFIG.borderRadius,
  minWidth: NODE_CONFIG.minWidth,
  boxShadow: NODE_CONFIG.boxShadow,
  fontFamily: 'Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif',
  color: NODE_CONFIG.headerColor,
  transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
  position: 'relative'
}))

// 计算标题栏样式
const headerStyle = computed(() => ({
  backgroundColor: getNodeTypeColor(nodeType.value),
  padding: NODE_CONFIG.headerPadding,
  borderRadius: NODE_CONFIG.headerBorderRadius,
  fontSize: NODE_CONFIG.headerFontSize,
  textTransform: NODE_CONFIG.headerTextTransform,
  letterSpacing: NODE_CONFIG.headerLetterSpacing,
  color: NODE_CONFIG.headerColor,
  textShadow: NODE_CONFIG.headerTextShadow,
  marginBottom: '0',
  fontWeight: NODE_CONFIG.headerFontWeight
}))

// 排序输入 Pin：执行流优先
const sortedInputs = computed(() => {
  return [...inputs.value].sort((a, b) => {
    if (a.type === 'execution' && b.type !== 'execution') return -1
    if (a.type !== 'execution' && b.type === 'execution') return 1
    return 0
  })
})

// 排序输出 Pin：执行流优先
const sortedOutputs = computed(() => {
  return [...outputs.value].sort((a, b) => {
    if (a.type === 'execution' && b.type !== 'execution') return -1
    if (a.type !== 'execution' && b.type === 'execution') return 1
    return 0
  })
})

// 检查 Pin 是否已连接
function isPinConnected(pinId: string, type: 'input' | 'output'): boolean {
  const nodeId = props.id
  const edges = blueprintStore.edges

  if (type === 'input') {
    // 输入 pin：检查是否有边连接到这个节点的这个 handle
    return edges.some(edge =>
      edge.target === nodeId &&
      edge.targetHandle === pinId
    )
  } else {
    // 输出 pin：检查是否有边从这个节点的这个 handle 发出
    return edges.some(edge =>
      edge.source === nodeId &&
      edge.sourceHandle === pinId
    )
  }
}

// 获取数据 Pin 的完整样式（输入）
function getDataPinStyle(dataType: string, connected: boolean): any {
  const color = getDataTypeColor(dataType)
  return {
    width: PIN_CONFIG.dataSize.width,
    height: PIN_CONFIG.dataSize.height,
    borderRadius: '50%',
    border: `${PIN_CONFIG.borderWidth} solid ${color}`,
    backgroundColor: connected ? color : 'transparent',
    cursor: 'crosshair',
    transform: HANDLE_CONFIG.leftTransform
  }
}

// 获取数据 Pin 的完整样式（输出）
function getDataPinStyleForOutput(dataType: string, connected: boolean): any {
  const color = getDataTypeColor(dataType)
  return {
    width: PIN_CONFIG.dataSize.width,
    height: PIN_CONFIG.dataSize.height,
    borderRadius: '50%',
    border: `${PIN_CONFIG.borderWidth} solid ${color}`,
    backgroundColor: connected ? color : 'transparent',
    cursor: 'crosshair',
    transform: HANDLE_CONFIG.rightTransform
  }
}
</script>

<style>
/* 节点整体样式 */
.blueprint-node {
  border: 1px solid;
  padding: var(--node-padding);
  box-shadow: var(--node-box-shadow);
  min-width: var(--node-min-width);
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #e0e0e0;
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
  position: relative;
}

.blueprint-node:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
  border-color: var(--hover-border-color, #4a4a4a);
}

.blueprint-node.node-selected {
  position: relative;
  z-index: 10;
}

.blueprint-node.node-selected::before {
  content: '';
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 2px solid #FFA500;
  border-radius: 4px;
  pointer-events: none;
}

/* 节点头部 */
.node-header {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-title {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 节点主体 */
.node-body {
  display: flex;
  padding: 6px 0;
  gap: 8px;
}

/* Pin 区域 */
.node-pins {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.node-inputs {
  padding-right: 0;
}

.node-outputs {
  padding-left: 0;
}

/* 节点内容区域 */
.node-content {
  flex: 1;
  min-width: 16px;
}

/* Pin 容器 */
.pin-container {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  height: 22px;
  padding: 0 2px;
}

.pin-input {
  flex-direction: row;
  justify-content: flex-start;
  padding-left: 24px; /* 向内偏移 Pin 连接点宽度 (12px * 2) */
}

.pin-output {
  flex-direction: row-reverse;
  justify-content: flex-start;
  padding-right: 24px; /* 向内偏移 Pin 连接点宽度 (12px * 2) */
}

/* Pin 标签 */
.pin-label {
  font-size: 10px;
  color: var(--pin-label-color, #a0a0a0);
  white-space: nowrap;
  user-select: none;
  font-weight: 400;
}

.pin-exec .pin-label {
  color: var(--pin-exec-label-color, #d0d0d0);
  font-weight: 500;
}

/* ========== Vue Flow Handle 样式 ========== */

/* 通用 Handle 样式 */
.vue-flow__handle {
  border-width: 2px !important;
  border-style: solid !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: transform 0.1s ease, filter 0.1s ease !important;
  z-index: 10 !important;
  top: 50% !important;
}

/* 数据 Handle - 默认透明背景（不使用 !important） */
.vue-flow__handle.data-handle {
  background: transparent;
}

.vue-flow__handle:hover {
  transform: scale(1.15) !important;
  filter: brightness(1.2);
}

/* 执行流 Handle - 移除边框 */
.vue-flow__handle.exec-handle {
  border: none !important;
  background: transparent !important;
}

/* 左侧 Handle - 输入 Pin */
.handle-left {
  left: 3px !important;
  transform: translate(0%, -50%) !important;
}

.handle-left:hover {
  transform: translate(0%, -50%) scale(1.15) !important;
}

/* 右侧 Handle - 输出 Pin */
.handle-right {
  right: 3px !important;
  transform: translate(0%, -50%) !important;
}

.handle-right:hover {
  transform: translate(0%, -50%) scale(1.15) !important;
}

/* 执行流 Pin SVG */
.pin-svg {
  display: block;
  pointer-events: none;
}
</style>
