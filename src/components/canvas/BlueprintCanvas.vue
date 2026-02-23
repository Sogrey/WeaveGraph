<template>
  <div class="blueprint-canvas" @contextmenu="onCanvasContextMenu">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :default-viewport="{ x: 0, y: 0, zoom: CANVAS_CONFIG.defaultZoom }"
      :min-zoom="CANVAS_CONFIG.minZoom"
      :max-zoom="CANVAS_CONFIG.maxZoom"
      :fit-view-on-init="false"
      :selection-on-drag="true"
      :selection-mode="SelectionMode.Partial"
      :pan-on-scroll="true"
      :zoom-on-scroll="true"
      :zoom-on-pinch="true"
      :pan-on-drag="true"
      :select-nodes-on-drag="true"
      @connect="onConnect"
      @node-click="onNodeClick"
      @node-context-menu="onNodeContextMenu"
      @node-drag-stop="onNodeDragStop"
      @edge-click="onEdgeClick"
      @edge-dblclick="onEdgeDblClick"
      @selection-change="onSelectionChange"
      @pane-click="onPaneClick"
    >
      <!-- 背景 -->
      <Background
        :gap="CANVAS_CONFIG.gridSize"
        pattern="dots"
        :color="gridColor"
      />

      <!-- 控制器 -->
      <Controls />

      <!-- 小地图 -->
      <MiniMap
        :node-color="getMiniMapNodeColor"
        :mask-color="MINIMAP_CONFIG.maskColor"
        :node-stroke-width="1"
        :node-stroke-color="'transparent'"
        :node-border-radius="2"
        :position="MINIMAP_CONFIG.position"
      />
    </VueFlow>

    <!-- 上下文菜单 -->
    <ContextMenu
      :visible="contextMenu.visible"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :menu-type="contextMenu.type"
      :target="contextMenu.target"
      @close="closeContextMenu"
      @select="onContextMenuSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, shallowRef, markRaw } from 'vue'
import { VueFlow, useVueFlow, SelectionMode } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'
import { useBlueprintStore } from '@/stores/blueprint'
import {
  CANVAS_CONFIG,
  MINIMAP_CONFIG,
  EDGE_CONFIG,
  getDataTypeColor,
  getNodeTypeColor
} from '@/config/blueprint'
import ContextMenu from './ContextMenu.vue'
import BlueprintNode from './BlueprintNode.vue'

const blueprintStore = useBlueprintStore()
const { onConnect: onFlowConnect, setViewport, viewport: flowViewport, fitView, removeEdges, addSelectedNodes, removeSelectedNodes } = useVueFlow()

// 使用ref进行双向绑定（Vue Flow需要能够修改节点的selected属性）
const nodes = ref(blueprintStore.nodes)
const edges = ref(blueprintStore.edges)

const nodeTypes = markRaw({
  blueprint: BlueprintNode
})

// 画布配置
const gridColor = ref(CANVAS_CONFIG.gridColor)

// 初始化时从store加载节点和边
if (blueprintStore.nodes.length > 0) {
  nodes.value = blueprintStore.nodes
}
if (blueprintStore.edges.length > 0) {
  edges.value = blueprintStore.edges
}

// 监听Vue Flow的viewport变化，同步到store
watch(flowViewport, (newViewport) => {
  if (newViewport) {
    blueprintStore.setViewport({
      x: newViewport.x,
      y: newViewport.y,
      zoom: newViewport.zoom
    })
  }
}, { deep: true })

// 监听Vue Flow的nodes选中状态变化，同步到store（只读取不修改）
watch(() => nodes.value, (newNodes) => {
  const selectedNodeIds = newNodes.filter(n => n.selected).map(n => n.id)
  blueprintStore.selectedNodes = selectedNodeIds
}, { deep: true })

// 监听Vue Flow的edges选中状态变化，同步到store（只读取不修改）
watch(() => edges.value, (newEdges) => {
  const selectedEdgeIds = newEdges.filter(e => e.selected).map(e => e.id)
  blueprintStore.selectedEdges = selectedEdgeIds
}, { deep: true })

// 监听store中nodes的变化，同步到Vue Flow
watch(() => blueprintStore.nodes, (newNodes) => {
  if (JSON.stringify(newNodes) !== JSON.stringify(nodes.value)) {
    nodes.value = newNodes
  }
}, { deep: true })

// 监听store中edges的变化，同步到Vue Flow
watch(() => blueprintStore.edges, (newEdges) => {
  if (JSON.stringify(newEdges) !== JSON.stringify(edges.value)) {
    edges.value = newEdges
  }
}, { deep: true })

// 上下文菜单
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  type: 'canvas' as 'canvas' | 'node' | 'pin',
  target: null as any
})

// 节点右键菜单
function onNodeContextMenu(event: any) {
  event.event.preventDefault()
  
  contextMenu.value = {
    visible: true,
    x: event.event.clientX,
    y: event.event.clientY,
    type: 'node',
    target: {
      id: event.node.id,
      ...event.node
    }
  }
}

// 画布右键菜单
function onCanvasContextMenu(event: MouseEvent) {
  event.preventDefault()

  // 计算画布坐标系中的位置（考虑视口平移和缩放）
  const canvasPosition = getCanvasPosition(event)

  contextMenu.value = {
    visible: true,
    x: event.clientX,
    y: event.clientY,
    type: 'canvas',
    target: canvasPosition
  }
}

// 获取画布坐标系中的位置（考虑视口平移和缩放）
function getCanvasPosition(event: MouseEvent): { x: number; y: number } {
  if (!flowViewport.value) {
    return { x: event.offsetX, y: event.offsetY }
  }

  const viewport = flowViewport.value
  const zoom = viewport.zoom || 1
  const panX = viewport.x || 0
  const panY = viewport.y || 0

  // 将屏幕坐标转换为画布坐标
  const x = (event.offsetX - panX) / zoom
  const y = (event.offsetY - panY) / zoom

  return { x, y }
}

// 节点点击
function onNodeClick(event: any) {
  console.log('Node click:', event.node.id, 'selected:', event.node.selected, 'ctrlKey:', event.ctrlKey, 'shiftKey:', event.shiftKey)

  // Shift+点击：切换选中状态（多选）
  if (event.shiftKey) {
    // Shift+点击：切换选中状态
    event.event.stopPropagation() // 阻止默认行为
    if (event.node.selected) {
      // 如果已选中，取消选中
      removeSelectedNodes([event.node])
    } else {
      // 如果未选中，添加到选中列表
      addSelectedNodes([event.node])
    }
  }
  // 其他情况由 Vue Flow 自动处理（会自动设置 selected 属性）
}

// 节点拖拽结束
function onNodeDragStop(event: any) {
  const position = event.position || event.node?.position || event
  blueprintStore.updateNodePosition(event.node.id, position)
}

// 边点击
function onEdgeClick(event: any) {
  console.log('Edge click:', event.edge.id)
  blueprintStore.selectEdge(event.edge.id)
}

// 边双击 - 删除边
function onEdgeDblClick(event: any) {
  console.log('Edge double click:', event.edge.id)
  event.event.stopPropagation()
  // 使用 Vue Flow 的 removeEdges 方法
  removeEdges([event.edge.id])
  // 同时更新 store
  deleteEdge(event.edge.id)
}

// 删除边
function deleteEdge(edgeId: string) {
  blueprintStore.removeEdge(edgeId)
}

// 画布点击
function onPaneClick() {
  blueprintStore.deselectAll()
  closeContextMenu()
}

// 选中状态变化
function onSelectionChange(event: any) {
  console.log('Selection changed:', event.nodes?.length || 0, 'nodes,', event.edges?.length || 0, 'edges')
  // Vue Flow 会自动更新 selectedNodes，这里不需要额外处理
}

// 连接节点
function onConnect(connection: any) {
  // 验证连接（内部会处理 exec 输出的独占连接）
  const isValid = blueprintStore.validateConnection(connection)
  if (!isValid) {
    return
  }

  // 获取源 Pin 和目标 Pin 的数据类型
  const sourceDataType = blueprintStore.getPinDataType(connection.source, connection.sourceHandle, true)
  const targetDataType = blueprintStore.getPinDataType(connection.target, connection.targetHandle, false)

  // 如果数据类型不同且都不是 any,则自动插入类型转换节点
  if (sourceDataType && targetDataType &&
      sourceDataType !== 'any' && targetDataType !== 'any' &&
      sourceDataType !== targetDataType) {
    // 创建类型转换连接（内部会处理连接创建）
    blueprintStore.createTypeConversionConnection({
      ...connection,
      style: {
        strokeWidth: EDGE_CONFIG.strokeWidth,
        stroke: getEdgeColor(connection.source, connection.sourceHandle)
      },
      type: EDGE_CONFIG.type,
      animated: EDGE_CONFIG.animated
    })
    return
  }

  // 获取连接线颜色
  const edgeColor = getEdgeColor(connection.source, connection.sourceHandle)

  // 创建连接（应用全局配置）
  blueprintStore.addConnection({
    ...connection,
    style: {
      strokeWidth: EDGE_CONFIG.strokeWidth,
      stroke: edgeColor
    },
    type: EDGE_CONFIG.type,
    animated: EDGE_CONFIG.animated
  })
}

// 获取连接线颜色（基于数据类型）
function getEdgeColor(nodeId: string, handleId: string): string {
  const node = nodes.value.find(n => n.id === nodeId)
  if (!node) return EDGE_CONFIG.defaultColor

  // 查找对应的 pin
  const outputs = (node.data as any).outputs || []
  const pin = outputs.find((p: any) => p.id === handleId)

  if (!pin) return EDGE_CONFIG.defaultColor

  // 执行流使用白色
  if (pin.type === 'execution') {
    return getDataTypeColor('exec')
  }

  // 数据类型使用对应颜色
  return getDataTypeColor(pin.dataType || 'any')
}

// 获取小地图中节点的颜色（基于节点类型）
function getMiniMapNodeColor(node: any): string {
  const nodeType = (node.data as any)?.nodeType || 'default'
  return getNodeTypeColor(nodeType)
}

// 关闭上下文菜单
function closeContextMenu() {
  contextMenu.value.visible = false
}

// 上下文菜单选择
function onContextMenuSelect(action: string, data: any) {
  switch (action) {
    case 'addNode':
      blueprintStore.addNode(data.nodeDefinitionId, data.position)
      break
    case 'deleteNode':
      blueprintStore.deleteNode(data.nodeId)
      break
    case 'duplicateNode':
      blueprintStore.duplicateNode(data.nodeId)
      break
    case 'centerView':
      setViewport({ x: 0, y: 0, zoom: 1 })
      break
    case 'fitView':
      fitView({ padding: 0.1 })
      break
    default:
      console.log('Unknown action:', action)
  }
  
  closeContextMenu()
}

// 快捷键处理
function handleKeyDown(event: KeyboardEvent) {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0

  // Ctrl/Cmd + S: 保存
  if ((event.ctrlKey || event.metaKey) && event.key === 's') {
    event.preventDefault()
    blueprintStore.saveBlueprint()
  }

  // Ctrl/Cmd + Z: 撤销
  if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
    event.preventDefault()
    blueprintStore.undo()
  }

  // Ctrl/Cmd + Y 或 Ctrl/Cmd + Shift + Z: 重做
  if ((event.ctrlKey || event.metaKey) && (event.key === 'y' || (event.key === 'z' && event.shiftKey))) {
    event.preventDefault()
    blueprintStore.redo()
  }

  // Ctrl/Cmd + C: 复制选中节点
  if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
    if (blueprintStore.selectedNodes.length > 0) {
      event.preventDefault()
      blueprintStore.copySelectedNodes()
    }
  }

  // Ctrl/Cmd + V: 粘贴节点
  if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
    event.preventDefault()
    blueprintStore.pasteNodes()
  }

  // Delete: 删除选中节点
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (blueprintStore.selectedNodes.length > 0) {
      event.preventDefault()
      blueprintStore.deleteSelectedNodes()
    }
  }

  // F: 居中视图
  if (event.key === 'f') {
    event.preventDefault()
    setViewport({ x: 0, y: 0, zoom: 1 })
  }

  // Tab: 快速添加节点
  if (event.key === 'Tab') {
    event.preventDefault()
    contextMenu.value = {
      visible: true,
      x: window.innerWidth / 2 - 120,
      y: window.innerHeight / 2 - 200,
      type: 'canvas',
      target: { x: 0, y: 0 }
    }
  }

  // Escape: 取消选择
  if (event.key === 'Escape') {
    blueprintStore.deselectAll()
    closeContextMenu()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
  // 将 Vue Flow API 设置到 store，以便菜单可以调用视图控制方法
  blueprintStore.setVueFlowAPI({ setViewport, fitView, viewport: flowViewport })
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.blueprint-canvas {
  width: 100%;
  height: 100%;
  background: #1a1a1a;
  position: relative;
}

:deep(.vue-flow) {
  background: #1a1a1a;
}

:deep(.vue-flow__node) {
  font-size: 13px;
}

:deep(.vue-flow__edge-path) {
  stroke: #555555;
  stroke-width: 2;
}

:deep(.vue-flow__edge.selected .vue-flow__edge-path) {
  stroke: #0078d4;
}

:deep(.vue-flow__edge.animated .vue-flow__edge-path) {
  stroke-dasharray: 5;
  animation: dash 1s linear infinite;
}

@keyframes dash {
  from {
    stroke-dashoffset: 10;
  }
  to {
    stroke-dashoffset: 0;
  }
}

/* 小地图样式 */
:deep(.vue-flow__minimap) {
  background: rgba(26, 26, 26, 0.9) !important;
  border: 1px solid #444444 !important;
  border-radius: 4px !important;
}

:deep(.vue-flow__minimap-node) {
  border-radius: 2px !important;
}

:deep(.vue-flow__minimap-mask) {
  fill: rgba(0, 120, 212, 0.2) !important;
  stroke: #0078d4 !important;
  stroke-width: 1 !important;
}

/* 边悬停效果 */
:deep(.vue-flow__edge:hover .vue-flow__edge-path) {
  stroke-width: 4px !important;
  filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.3));
}

/* 框选框样式 */
::deep(.vue-flow__selection) {
  background: rgba(0, 120, 212, 0.1) !important;
  border: 1px solid rgba(0, 120, 212, 0.5) !important;
}


/* 选中的节点样式 */
::deep(.vue-flow__node.selected) {
  outline: 3px solid #0078d4 !important;
  outline-offset: -3px !important;
  border-radius: 4px !important;
}

/* 选中节点内部的高亮 */
::deep(.vue-flow__node.selected > *) {
  position: relative;
}

::deep(.vue-flow__node.selected > *::after) {
  content: '';
  position: absolute;
  top: -3px;
  left: -3px;
  right: -3px;
  bottom: -3px;
  border: 2px solid #0078d4;
  border-radius: 4px;
  pointer-events: none;
}
</style>
