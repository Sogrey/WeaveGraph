<template>
  <Teleport to="body">
    <Transition name="fade">
      <div 
        v-if="visible"
        class="context-menu"
        :style="{ left: `${x}px`, top: `${y}px` }"
        @click.stop
      >
        <!-- 画布空白处右键菜单 -->
        <template v-if="menuType === 'canvas'">
          <div class="menu-section">
            <input
              v-model="searchQuery"
              ref="searchInput"
              type="text"
              placeholder="🔍 搜索节点..."
              class="menu-search"
            />
          </div>

          <div class="menu-section scrollable">
            <!-- 树形菜单 -->
            <div
              v-for="category in filteredCategories"
              :key="category.id"
              class="category-container"
            >
              <div
                class="menu-item category-item"
                @click="toggleCategory(category.id)"
              >
                <span class="category-arrow">
                  {{ expandedCategories.has(category.id) ? '▼' : '▶' }}
                </span>
                <span class="category-icon">{{ getCategoryIcon(category.id) }}</span>
                <span class="category-name" v-html="highlightText(category.name, searchQuery)"></span>
                <span class="node-count">({{ category.nodes.length }})</span>
              </div>

              <div v-if="expandedCategories.has(category.id)" class="category-nodes">
                <div
                  v-for="node in category.nodes"
                  :key="node.type"
                  class="menu-item node-item"
                  @click="addNode(node)"
                >
                  <span class="node-color" :style="{ background: node.color }"></span>
                  <span class="node-name" v-html="highlightText(node.name, searchQuery)"></span>
                </div>
              </div>
            </div>

            <div v-if="filteredCategories.length === 0" class="empty-result">
              未找到匹配的节点
            </div>
          </div>
        </template>
        
        <!-- 节点右键菜单 -->
        <template v-else-if="menuType === 'node'">
          <div class="menu-section">
            <div class="menu-item" @click="deleteNode">✂️ 删除</div>
            <div class="menu-item" @click="duplicateNode">📋 复制</div>
            <div class="menu-item" @click="copyReference">📎 复制引用</div>
          </div>
          
          <div class="menu-divider"></div>
          
          <div class="menu-section">
            <div class="menu-item" @click="disconnectAll">🔗 断开所有连接</div>
            <div class="menu-item" @click="disconnectInputs">🔗 断开输入连接</div>
            <div class="menu-item" @click="disconnectOutputs">🔗 断开输出连接</div>
          </div>
          
          <div class="menu-divider"></div>
          
          <div class="menu-section">
            <div class="menu-item" @click="addComment">📌 添加注释</div>
            <div class="menu-item" @click="toggleCollapse">
              📁 {{ target.collapsed ? '展开' : '折叠' }}节点
            </div>
          </div>
          
          <div class="menu-divider"></div>
          
          <div class="menu-section">
            <div class="menu-item" @click="editStyle">🎨 编辑样式</div>
            <div class="menu-item" @click="editDefinition">🔧 编辑节点定义</div>
          </div>
        </template>
        
        <!-- Pin右键菜单 -->
        <template v-else-if="menuType === 'pin'">
          <div class="menu-section">
            <div class="menu-item" @click="disconnectPin">🔗 断开连接</div>
            <div class="menu-item" @click="disconnectAllPins">🔗 断开所有连接</div>
          </div>
          
          <div class="menu-divider"></div>
          
          <div v-if="target.type === 'data'" class="menu-section">
            <div class="menu-item" @click="copyValue">📋 复制值</div>
            <div class="menu-item" @click="viewType">🔍 查看类型</div>
          </div>
          
          <div v-if="target.type === 'data'" class="menu-divider"></div>
          
          <div v-if="target.type === 'data'" class="menu-section">
            <div class="menu-item">🔄 添加转换</div>
            <div class="menu-submenu">
              <div class="menu-item" @click="addConversion('String->Number')">String→Number</div>
              <div class="menu-item" @click="addConversion('Number->String')">Number→String</div>
              <div class="menu-item" @click="addConversion('Any->Type')">Any→Type</div>
            </div>
          </div>
          
          <div v-if="target.type === 'execution'" class="menu-section">
            <div class="menu-item" @click="addExecutionNode">➕ 添加执行节点</div>
            <div class="menu-item" @click="addDelayNode">➕ 添加延迟节点</div>
          </div>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useBlueprintStore } from '@/stores/blueprint'
import { getNodeTypeColor } from '@/config/blueprint'

const props = defineProps<{
  visible: boolean
  x: number
  y: number
  menuType: 'canvas' | 'node' | 'pin'
  target: any
}>()

const emit = defineEmits<{
  close: []
  select: [action: string, data: any]
}>()

const searchQuery = ref('')
const expandedCategories = ref<Set<string>>(new Set(['events', 'flow'])) // 默认展开前两个分类
const searchInput = ref<HTMLInputElement | null>(null)

// 节点分类数据
const nodeTypeMap: Record<string, string> = {
  'event_begin': 'event',
  'event_tick': 'event',
  'flow_branch': 'flow',
  'flow_for_loop': 'flow',
  'flow_sequence': 'flow',
  'flow_if': 'flow',
  'math_add': 'operator',
  'math_subtract': 'operator',
  'math_multiply': 'operator',
  'math_divide': 'operator',
  'math_compare': 'operator',
  'var_get': 'variable',
  'var_set': 'variable',
  'var_create': 'variable',
  'print': 'common',
  'return': 'common',
  'comment': 'common',
  'data_string': 'data',
  'data_number': 'data',
  'data_boolean': 'data',
  'data_array': 'data',
}

// 获取节点颜色
function getNodeColor(nodeType: string): string {
  return getNodeTypeColor(nodeType)
}

const allCategories = computed(() => {
  return [
    {
      id: 'events',
      name: '事件节点',
      icon: '⚡',
      nodes: [
        { type: 'event_begin', name: 'Begin', color: getNodeColor('event') },
        { type: 'event_tick', name: 'Tick', color: getNodeColor('event') },
      ]
    },
    {
      id: 'flow',
      name: '流程控制',
      icon: '🔄',
      nodes: [
        { type: 'flow_branch', name: 'Branch', color: getNodeColor('flow') },
        { type: 'flow_for_loop', name: 'For Loop', color: getNodeColor('flow') },
        { type: 'flow_sequence', name: 'Sequence', color: getNodeColor('flow') },
        { type: 'flow_if', name: 'If', color: getNodeColor('flow') },
      ]
    },
    {
      id: 'operators',
      name: '运算',
      icon: '🔢',
      nodes: [
        { type: 'math_add', name: 'Add (+)', color: getNodeColor('operator') },
        { type: 'math_subtract', name: 'Subtract (-)', color: getNodeColor('operator') },
        { type: 'math_multiply', name: 'Multiply (*)', color: getNodeColor('operator') },
        { type: 'math_divide', name: 'Divide (/)', color: getNodeColor('operator') },
        { type: 'math_compare', name: 'Compare', color: getNodeColor('operator') },
      ]
    },
    {
      id: 'variables',
      name: '变量',
      icon: '📦',
      nodes: [
        { type: 'var_get', name: 'Get Variable', color: getNodeColor('variable') },
        { type: 'var_set', name: 'Set Variable', color: getNodeColor('variable') },
        { type: 'var_create', name: 'Create Variable', color: getNodeColor('variable') },
      ]
    },
    {
      id: 'common',
      name: '常用',
      icon: '🔧',
      nodes: [
        { type: 'print', name: 'Print', color: getNodeColor('common') },
        { type: 'return', name: 'Return', color: getNodeColor('common') },
        { type: 'comment', name: 'Comment', color: getNodeColor('common') },
      ]
    },
    {
      id: 'data',
      name: '数据',
      icon: '📊',
      nodes: [
        { type: 'data_string', name: 'String', color: getNodeColor('data') },
        { type: 'data_number', name: 'Number', color: getNodeColor('data') },
        { type: 'data_boolean', name: 'Boolean', color: getNodeColor('data') },
        { type: 'data_array', name: 'Array', color: getNodeColor('data') },
      ]
    }
  ]
})

// 过滤后的分类
const filteredCategories = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()

  if (!query) {
    // 没有搜索关键字时，使用默认展开的分类
    return allCategories.value
  }

  // 有搜索关键字时，自动展开所有包含匹配项的分类
  const filtered = allCategories.value
    .map(category => ({
      ...category,
      nodes: category.nodes.filter(node =>
        node.name.toLowerCase().includes(query) ||
        node.type.toLowerCase().includes(query)
      )
    }))
    .filter(category => category.nodes.length > 0)

  // 自动展开所有匹配的分类
  filtered.forEach(category => {
    expandedCategories.value.add(category.id)
  })

  return filtered
})

// 高亮显示关键字
function highlightText(text: string, query: string): string {
  if (!query) return text

  const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi')
  return text.replace(regex, '<mark class="highlight">$1</mark>')
}

// 转义正则表达式特殊字符
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 切换分类展开/收起
function toggleCategory(categoryId: string) {
  if (expandedCategories.value.has(categoryId)) {
    expandedCategories.value.delete(categoryId)
  } else {
    expandedCategories.value.add(categoryId)
  }
}

// 获取分类图标
function getCategoryIcon(categoryId: string): string {
  const category = allCategories.value.find(c => c.id === categoryId)
  return category?.icon || '📄'
}

// 获取 blueprint store
const blueprintStore = useBlueprintStore()

// ========== 节点右键菜单功能 ==========

// 删除节点
function deleteNode() {
  emit('select', 'deleteNode', { nodeId: props.target.id })
}

// 复制节点
function duplicateNode() {
  emit('select', 'duplicateNode', { nodeId: props.target.id })
}

// 复制引用
function copyReference() {
  const node = blueprintStore.nodes.find(n => n.id === props.target.id)
  if (node) {
    const ref = `${node.data.label} (${node.data.nodeType})`
    navigator.clipboard.writeText(ref).then(() => {
      console.log('Copied reference:', ref)
    })
  }
  emit('close')
}

// 断开所有连接
function disconnectAll() {
  const nodeId = props.target.id
  blueprintStore.edges = blueprintStore.edges.filter(e => e.source !== nodeId && e.target !== nodeId)
  emit('close')
}

// 断开输入连接
function disconnectInputs() {
  const nodeId = props.target.id
  blueprintStore.edges = blueprintStore.edges.filter(e => e.target !== nodeId)
  emit('close')
}

// 断开输出连接
function disconnectOutputs() {
  const nodeId = props.target.id
  blueprintStore.edges = blueprintStore.edges.filter(e => e.source !== nodeId)
  emit('close')
}

// 添加注释
function addComment() {
  // 在节点旁边添加一个注释节点
  const node = blueprintStore.nodes.find(n => n.id === props.target.id)
  if (node) {
    blueprintStore.addNode('comment', {
      x: node.position.x + 250,
      y: node.position.y
    })
  }
  emit('close')
}

// 展开/折叠节点
function toggleCollapse() {
  const node = blueprintStore.nodes.find(n => n.id === props.target.id)
  if (node) {
    node.data.collapsed = !node.data.collapsed
  }
  emit('close')
}

// 编辑样式
function editStyle() {
  // TODO: 打开样式编辑对话框
  console.log('Edit style for node:', props.target.id)
  emit('close')
}

// 编辑节点定义
function editDefinition() {
  // TODO: 打开节点定义编辑对话框
  console.log('Edit definition for node:', props.target.id)
  emit('close')
}

// ========== Pin右键菜单功能 ==========

// 断开Pin连接
function disconnectPin() {
  const pinId = props.target.pinId
  const nodeId = props.target.nodeId
  const type = props.target.type // 'input' or 'output'
  
  if (type === 'input') {
    blueprintStore.edges = blueprintStore.edges.filter(e => !(e.target === nodeId && e.targetHandle === pinId))
  } else {
    blueprintStore.edges = blueprintStore.edges.filter(e => !(e.source === nodeId && e.sourceHandle === pinId))
  }
  emit('close')
}

// 断开所有Pin连接
function disconnectAllPins() {
  disconnectAll()
}

// 复制值
function copyValue() {
  const nodeId = props.target.nodeId
  const node = blueprintStore.nodes.find(n => n.id === nodeId)
  if (node) {
    // TODO: 从节点数据中获取实际值
    const value = node.data.value || 'null'
    navigator.clipboard.writeText(String(value)).then(() => {
      console.log('Copied value:', value)
    })
  }
  emit('close')
}

// 查看类型
function viewType() {
  const dataType = props.target.dataType
  console.log('Pin data type:', dataType)
  alert(`数据类型: ${dataType}`)
}

// 添加类型转换
function addConversion(conversionType: string) {
  const sourceNodeId = props.target.nodeId
  const sourcePinId = props.target.pinId
  const sourceNode = blueprintStore.nodes.find(n => n.id === sourceNodeId)
  
  if (!sourceNode) {
    emit('close')
    return
  }

  let targetNodeType: string = ''
  switch (conversionType) {
    case 'String->Number':
      targetNodeType = 'convert_string_to_number'
      break
    case 'Number->String':
      targetNodeType = 'convert_number_to_string'
      break
    case 'Any->Type':
      targetNodeType = 'data_string' // 默认转为字符串
      break
  }

  // 在源节点右侧添加转换节点
  const newNode = blueprintStore.addNode(targetNodeType, {
    x: sourceNode.position.x + 200,
    y: sourceNode.position.y
  })

  // 创建连接
  if (newNode) {
    blueprintStore.addConnection({
      id: `edge_${Date.now()}`,
      source: sourceNodeId,
      sourceHandle: sourcePinId,
      target: newNode.id,
      targetHandle: 'input',
      type: 'default',
      animated: false
    })
  }

  emit('close')
}

// 添加执行节点
function addExecutionNode() {
  const nodeId = props.target.nodeId
  const node = blueprintStore.nodes.find(n => n.id === nodeId)
  if (node) {
    blueprintStore.addNode('flow_sequence', {
      x: node.position.x + 200,
      y: node.position.y
    })
  }
  emit('close')
}

// 添加延迟节点
function addDelayNode() {
  const nodeId = props.target.nodeId
  const node = blueprintStore.nodes.find(n => n.id === nodeId)
  if (node) {
    blueprintStore.addNode('flow_branch', {
      x: node.position.x + 200,
      y: node.position.y
    })
  }
  emit('close')
}

// 添加节点
function addNode(node: any) {
  emit('select', 'addNode', {
    nodeDefinitionId: node.type,
    position: props.menuType === 'canvas' ? props.target : { x: 100, y: 100 }
  })
}

// 点击外部关闭菜单
function handleClickOutside(event: MouseEvent) {
  const menu = document.querySelector('.context-menu')
  if (menu && !menu.contains(event.target as Node)) {
    emit('close')
  }
}

// 监听 visible 变化,自动聚焦搜索框
watch(() => props.visible, (visible) => {
  if (visible) {
    nextTick(() => {
      searchInput.value?.focus()
    })
  } else {
    // 重置状态
    searchQuery.value = ''
    expandedCategories.value = new Set(['events', 'flow'])
  }
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.context-menu {
  position: fixed;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  min-width: 260px;
  max-height: 500px;
  overflow: hidden;
}

.menu-search {
  width: calc(100% - 24px);
  margin: 8px 12px;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 13px;
}

.menu-search:focus {
  outline: none;
  border-color: var(--primary-color);
}

.menu-section {
  padding: 4px 0;
}

.menu-section.scrollable {
  max-height: 300px;
  overflow-y: auto;
}

.menu-item {
  padding: 8px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background 0.15s;
  white-space: nowrap;
}

.menu-item:hover {
  background: var(--hover-bg);
}

.category-item {
  font-weight: 500;
  user-select: none;
}

.category-arrow {
  font-size: 10px;
  color: var(--text-tertiary);
  transition: transform 0.2s;
  width: 12px;
}

.category-icon {
  font-size: 16px;
}

.category-name {
  flex: 1;
}

.node-count {
  font-size: 12px;
  color: var(--text-tertiary);
}

.category-nodes {
  padding-left: 20px;
  border-left: 1px solid var(--border-color);
  margin-left: 12px;
}

.node-item {
  padding: 8px 16px 8px 20px;
  font-weight: normal;
}

.node-color {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  flex-shrink: 0;
}

.node-name {
  font-size: 13px;
  color: var(--text-primary);
}

.empty-result {
  padding: 16px;
  text-align: center;
  color: var(--text-tertiary);
}

.menu-submenu {
  padding-left: 24px;
}

/* 高亮样式 */
:deep(.highlight) {
  background-color: rgba(255, 165, 0, 0.3);
  color: #ffa500;
  padding: 0 2px;
  border-radius: 2px;
  font-weight: 600;
}


.menu-divider {
  height: 1px;
  background: var(--border-color);
  margin: 4px 0;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
