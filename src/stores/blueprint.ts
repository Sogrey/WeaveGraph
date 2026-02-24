import { ref, nextTick } from 'vue'
import { defineStore } from 'pinia'
import { EDGE_CONFIG, getNodeTypeColor, getDataTypeColor } from '@/config/blueprint'

// 导入节点注册系统
import { nodeRegistry } from '@/components/blueprint-nodes'

// 初始化蓝图节点系统（异步）
import { initializeBlueprintNodes } from '@/components/blueprint-nodes'
initializeBlueprintNodes().catch((error) => {
  console.error('[BlueprintStore] 初始化节点系统失败:', error)
})

/**
 * ⚠️ 重要提示
 *
 * 此文件包含大量已废弃的代码生成函数(约第824-1175行)
 * 这些函数已被 NodeRegistry 自动生成系统替代
 *
 * 保留原因:
 * - 用于参考和理解原有逻辑
 * - 确保向后兼容性
 * - 后续可以完全删除这些代码
 *
 * 新的代码生成方式:
 * - 节点定义分散在 src/components/blueprint-nodes/core/ 下的各模块中
 * - 代码生成器附加在每个节点的 codeGenerator 函数中
 * - getNodeCodeGenerator() 和 getNodeValueGeneratorFromRegistry() 从 NodeRegistry 获取
 */

export const useBlueprintStore = defineStore('blueprint', () => {
  // 节点列表
  const nodes = ref<any[]>([])

  // 连接列表
  const edges = ref<any[]>([])

  // 选中的节点
  const selectedNodes = ref<string[]>([])

  // 选中的边
  const selectedEdges = ref<string[]>([])

  // 视口状态
  const viewport = ref({ x: 0, y: 0, zoom: 1 })

  // Vue Flow API 引用（从 BlueprintCanvas 组件设置）
  let vueFlowAPI: any = null

  // 左侧面板状态
  const leftPanelVisible = ref(true)

  // 右侧面板状态
  const rightPanelVisible = ref(false)

  // 编译状态
  const isCompiling = ref(false)

  // 编译状态文本
  const compilationStatus = ref<'idle' | 'compiling' | 'success' | 'error'>('idle')

  // 上次编译时间
  const lastCompileTime = ref<number | null>(null)

  // 鼠标位置
  const cursorPosition = ref<{ x: number; y: number } | null>(null)

  // 历史记录
  const history = ref<{ nodes: any[]; edges: any[] }[]>([])
  const historyIndex = ref(-1)
  const maxHistorySize = 50

  // 添加节点
  function addNode(nodeDefinitionId: string, position: any) {
    // 安全地提取坐标
    let x = 100
    let y = 100

    if (position && typeof position === 'object') {
      x = typeof position.x === 'number' ? position.x : 100
      y = typeof position.y === 'number' ? position.y : 100
    }

    const definition = getNodeDefinition(nodeDefinitionId)

    // 使用随机数生成唯一 ID，避免快速创建时冲突
    const uniqueId = `node_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`

    const newNode = {
      id: uniqueId,
      type: 'blueprint',
      position: { x, y },
      data: {
        name: definition.label,
        description: `${nodeDefinitionId} node`,
        nodeType: nodeDefinitionId,
        label: definition.label,
        inputs: getPinInputs(nodeDefinitionId),
        outputs: getPinOutputs(nodeDefinitionId)
      }
    }

    nodes.value.push(newNode)
    saveHistory()
    return newNode
  }

  // 获取输入端点
  // 从 NodeRegistry 获取节点定义,自动转换为 store 格式

  function getPinInputs(type: string): any[] {
    const nodeDef = nodeRegistry.getNode(type)

    if (nodeDef && nodeDef.inputs) {
      // 转换为 store 使用的格式
      return nodeDef.inputs.map(input => ({
        id: input.id,
        name: input.name,
        type: input.type === 'execution' ? 'execution' : 'data',
        dataType: input.dataType ? String(input.dataType) : undefined,
        required: input.required,
        description: input.description
      }))
    }

    // 如果未找到,返回空数组
    return []
  }

  // 获取输出端点
  // 从 NodeRegistry 获取节点定义,自动转换为 store 格式

  function getPinOutputs(type: string): any[] {
    const nodeDef = nodeRegistry.getNode(type)

    if (nodeDef && nodeDef.outputs) {
      // 转换为 store 使用的格式
      return nodeDef.outputs.map(output => ({
        id: output.id,
        name: output.name,
        type: output.type === 'execution' ? 'execution' : 'data',
        dataType: output.dataType ? String(output.dataType) : undefined,
        description: output.description
      }))
    }

    // 如果未找到,返回空数组
    return []
  }

  // 获取节点定义
  // 使用 NodeRegistry 来获取节点定义,而不是硬编码

  function getNodeDefinition(type: string): any {
    // 从 NodeRegistry 获取节点定义
    const nodeDef = nodeRegistry.getNode(type)

    if (nodeDef) {
      // 转换为 store 使用的格式(保持向后兼容)
      return {
        label: nodeDef.displayName,
        color: nodeDef.color || getNodeTypeColor(nodeDef.nodeType),
        category: nodeDef.category,
        nodeType: nodeDef.nodeType,
        description: nodeDef.description,
        // 可以在这里添加更多属性
      }
    }

    // 如果未找到,返回默认定义
    return {
      label: type,
      color: getNodeTypeColor('default'),
      category: 'utilities',
      nodeType: 'default'
    }
  }

  // 删除节点
  function removeNode(nodeId: string) {
    nodes.value = nodes.value.filter(n => n.id !== nodeId)
    // 删除相关连接
    edges.value = edges.value.filter(e => e.source !== nodeId && e.target !== nodeId)
    saveHistory()
  }

  // 添加连接
  function addConnection(connection: any) {
    // 获取连接线颜色（基于源 pin 的数据类型）
    const sourceNode = nodes.value.find(n => n.id === connection.source)
    let edgeColor: string = EDGE_CONFIG.defaultColor as string

    if (sourceNode) {
      const outputs = (sourceNode.data as any).outputs || []
      const pin = outputs.find((p: any) => p.id === connection.sourceHandle)

      if (pin) {
        // 执行流使用白色
        if (pin.type === 'execution') {
          edgeColor = getDataTypeColor('exec')
        } else {
          // 数据类型使用对应颜色
          edgeColor = getDataTypeColor(pin.dataType || 'any')
        }
      }
    }

    const newEdge = {
      id: `edge_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      source: connection.source,
      sourceHandle: connection.sourceHandle,
      target: connection.target,
      targetHandle: connection.targetHandle,
      type: connection.type || EDGE_CONFIG.type,
      animated: connection.animated !== undefined ? connection.animated : EDGE_CONFIG.animated,
      style: connection.style || {
        strokeWidth: EDGE_CONFIG.strokeWidth,
        stroke: edgeColor
      }
    }

    edges.value.push(newEdge)
    saveHistory()
    return newEdge
  }

  /**
   * 数据类型转换映射
   * 定义哪些数据类型可以自动转换为其他类型
   */
  const dataTypeConversions: Record<string, string[]> = {
    'number': ['string', 'boolean', 'any'],
    'string': ['number', 'boolean', 'any'],
    'boolean': ['string', 'number', 'any'],
    'array': ['any'],
    'object': ['any'],
    'any': ['number', 'string', 'boolean', 'array', 'object']
  }

  /**
   * 获取连接点的数据类型
   */
  function getPinDataType(nodeId: string, handleId: string, isSource: boolean): string | null {
    const node = nodes.value.find(n => n.id === nodeId)
    if (!node) return null

    const pins = isSource ? (node.data as any).outputs : (node.data as any).inputs
    const pin = pins?.find((p: any) => p.id === handleId)

    return pin?.dataType || 'any'
  }

  /**
   * 检查两个 Pin 是否可以连接
   */
  function canConnectPins(sourceDataType: string, targetDataType: string, isSourceExec: boolean, isTargetExec: boolean): boolean {
    // exec 只能连接 exec
    if (isSourceExec || isTargetExec) {
      return isSourceExec && isTargetExec
    }

    // 任意类型可以连接任意类型
    if (sourceDataType === 'any' || targetDataType === 'any') {
      return true
    }

    // 相同数据类型可以连接
    if (sourceDataType === targetDataType) {
      return true
    }

    // 检查是否支持类型转换
    const conversions = dataTypeConversions[sourceDataType]
    if (conversions && conversions.includes(targetDataType)) {
      return true
    }

    return false
  }

  /**
   * 获取类型转换节点 ID
   * 根据 sourceType 和 targetType 返回对应的转换节点类型
   */
  function getConversionNodeType(sourceType: string, targetType: string): string | null {
    if (sourceType === 'number' && targetType === 'string') {
      return 'convert_number_to_string'
    }
    if (sourceType === 'string' && targetType === 'number') {
      return 'convert_string_to_number'
    }
    if (sourceType === 'boolean' && targetType === 'string') {
      return 'convert_boolean_to_string'
    }
    if (sourceType === 'string' && targetType === 'boolean') {
      return 'convert_string_to_boolean'
    }
    if (sourceType === 'number' && targetType === 'boolean') {
      return 'convert_number_to_boolean'
    }
    if (sourceType === 'boolean' && targetType === 'number') {
      return 'convert_boolean_to_number'
    }
    return null
  }

  /**
   * 创建类型转换连接
   * 当连接不同数据类型的 Pin 时,自动插入类型转换节点
   */
  function createTypeConversionConnection(connection: any): void {
    const sourceDataType = getPinDataType(connection.source, connection.sourceHandle, true)
    const targetDataType = getPinDataType(connection.target, connection.targetHandle, false)

    if (!sourceDataType || !targetDataType) {
      return
    }

    // 获取源节点和目标节点的位置
    const sourceNode = nodes.value.find(n => n.id === connection.source)
    const targetNode = nodes.value.find(n => n.id === connection.target)

    if (!sourceNode || !targetNode) {
      return
    }

    // 相同数据类型直接连接
    if (sourceDataType === targetDataType) {
      addConnection(connection)
      return
    }

    // 任意类型直接连接
    if (sourceDataType === 'any' || targetDataType === 'any') {
      addConnection(connection)
      return
    }

    // 如果需要类型转换
    const conversionNodeType = getConversionNodeType(sourceDataType, targetDataType)

    if (conversionNodeType) {
      // 计算转换节点的位置（在源节点和目标节点中间）
      const middleX = (sourceNode.position.x + targetNode.position.x) / 2
      const middleY = (sourceNode.position.y + targetNode.position.y) / 2

      // 获取转换节点的输入和输出 Pin 配置
      const conversionInputs = getPinInputs(conversionNodeType)
      const conversionOutputs = getPinOutputs(conversionNodeType)

      const conversionInputPin = conversionInputs[0]
      const conversionOutputPin = conversionOutputs[0]

      if (!conversionInputPin || !conversionOutputPin) {
        console.error('Invalid conversion node pins')
        return
      }

      // 创建类型转换节点
      const conversionNode = addNode(conversionNodeType, { x: middleX, y: middleY })

      // 使用 nextTick 和 setTimeout 双重保障，确保 Vue Flow 已经完全处理新节点
      nextTick(() => {
        // 使用 requestAnimationFrame 确保 DOM 已经渲染
        requestAnimationFrame(() => {
          // 创建源节点到转换节点的连接
          addConnection({
            source: connection.source,
            sourceHandle: connection.sourceHandle,
            target: conversionNode.id,
            targetHandle: conversionInputPin.id
          })

          // 创建转换节点到目标节点的连接
          addConnection({
            source: conversionNode.id,
            sourceHandle: conversionOutputPin.id,
            target: connection.target,
            targetHandle: connection.targetHandle
          })
        })
      })

      return
    }
  }

  /**
   * 验证连接
   */
  function validateConnection(connection: any): boolean {
    // 防止自连接
    if (connection.source === connection.target) {
      return false
    }

    // 防止重复连接
    const exists = edges.value.some(e =>
      e.source === connection.source &&
      e.target === connection.target &&
      e.sourceHandle === connection.sourceHandle &&
      e.targetHandle === connection.targetHandle
    )
    if (exists) {
      return false
    }

    // 获取源 Pin 和目标 Pin 的类型
    const sourceDataType = getPinDataType(connection.source, connection.sourceHandle, true)
    const targetDataType = getPinDataType(connection.target, connection.targetHandle, false)

    // 验证：源 pin 必须存在（必须是输出 pin）
    // 如果 sourceDataType 为 null，说明 sourceHandle 在 outputs 中不存在
    if (!sourceDataType) {
      return false
    }

    // 验证：目标 pin 必须存在（必须是输入 pin）
    // 如果 targetDataType 为 null，说明 targetHandle 在 inputs 中不存在
    if (!targetDataType) {
      return false
    }

    // 获取源 Pin 和目标 Pin 是否为执行流
    const sourceNode = nodes.value.find(n => n.id === connection.source)
    const targetNode = nodes.value.find(n => n.id === connection.target)

    if (!sourceNode || !targetNode) {
      return false
    }

    const sourceOutputs = (sourceNode.data as any).outputs || []
    const targetInputs = (targetNode.data as any).inputs || []

    const sourcePin = sourceOutputs.find((p: any) => p.id === connection.sourceHandle)
    const targetPin = targetInputs.find((p: any) => p.id === connection.targetHandle)

    // 二次验证：确保源 pin 是输出 pin，目标 pin 是输入 pin
    // 虽然上面的 getPinDataType 已经验证，但这里再次确认
    if (!sourcePin || !targetPin) {
      return false
    }

    const isSourceExec = sourcePin?.type === 'execution'
    const isTargetExec = targetPin?.type === 'execution'

    // 如果源 Pin 是执行流输出，检查是否已经连接
    if (isSourceExec) {
      const existingConnection = edges.value.find(e =>
        e.source === connection.source &&
        e.sourceHandle === connection.sourceHandle
      )

      // 如果已存在连接，先删除它（实现独占连接）
      if (existingConnection) {
        removeEdge(existingConnection.id)
      }
    }

    // 检查连接是否有效
    return canConnectPins(sourceDataType, targetDataType, isSourceExec, isTargetExec)
  }

  // 删除边
  function removeEdge(edgeId: string) {
    edges.value = edges.value.filter(e => e.id !== edgeId)
    saveHistory()
  }

  // 选中节点
  function selectNode(nodeId: string) {
    selectedNodes.value = [nodeId]
    selectedEdges.value = []
  }

  // 选中边
  function selectEdge(edgeId: string) {
    selectedEdges.value = [edgeId]
    selectedNodes.value = []
  }

  // 删除节点
  function deleteNode(nodeId: string) {
    removeNode(nodeId)
  }

  // 取消所有选中
  function deselectAll() {
    selectedNodes.value = []
    selectedEdges.value = []
  }

  // 更新节点位置
  function updateNodePosition(nodeId: string, position: any) {
    const node = nodes.value.find(n => n.id === nodeId)
    if (node) {
      node.position = position
    }
  }

  // 删除选中的节点
  function deleteSelectedNodes() {
    if (selectedNodes.value.length === 0) {
      return
    }

    selectedNodes.value.forEach(nodeId => {
      nodes.value = nodes.value.filter(n => n.id !== nodeId)
      // 删除相关连接
      edges.value = edges.value.filter(e => e.source !== nodeId && e.target !== nodeId)
    })
    selectedNodes.value = []
    saveHistory()
  }

  // 复制节点
  function duplicateNode(nodeId: string) {
    const node = nodes.value.find(n => n.id === nodeId)
    if (node) {
      const newNode = {
        ...node,
        id: `node_${Date.now()}`,
        position: {
          x: node.position.x + 50,
          y: node.position.y + 50
        }
      }
      nodes.value.push(newNode)
      saveHistory()
    }
  }

  // 保存蓝图
  function saveBlueprint() {
    const data = {
      nodes: nodes.value,
      edges: edges.value,
      viewport: viewport.value
    }
    const json = JSON.stringify(data, null, 2)
    localStorage.setItem('blueprint', json)
    console.log('Blueprint saved:', data)
  }

  // 撤销
  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--
      const state = history.value[historyIndex.value]
      if (state) {
        nodes.value = JSON.parse(JSON.stringify(state.nodes))
        edges.value = JSON.parse(JSON.stringify(state.edges))
        console.log('Undo - history index:', historyIndex.value)
      }
    } else {
      console.log('No more history to undo')
    }
  }

  // 重做
  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const state = history.value[historyIndex.value]
      if (state) {
        nodes.value = JSON.parse(JSON.stringify(state.nodes))
        edges.value = JSON.parse(JSON.stringify(state.edges))
        console.log('Redo - history index:', historyIndex.value)
      }
    } else {
      console.log('No more history to redo')
    }
  }

  // 保存历史记录（在修改节点/边时调用）
  function saveHistory() {
    const state = {
      nodes: JSON.parse(JSON.stringify(nodes.value)),
      edges: JSON.parse(JSON.stringify(edges.value))
    }

    // 如果当前不在历史记录末尾，删除后面的记录
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }

    // 添加新记录
    history.value.push(state)

    // 限制历史记录大小
    if (history.value.length > maxHistorySize) {
      history.value.shift()
    } else {
      historyIndex.value++
    }

    console.log('History saved - index:', historyIndex.value, 'size:', history.value.length)
  }

  // 新建蓝图
  function newBlueprint() {
    nodes.value = []
    edges.value = []
    viewport.value = { x: 0, y: 0, zoom: 1 }
    console.log('New blueprint created')
  }

  // 导出蓝图
  function exportBlueprint() {
    const data = {
      nodes: nodes.value,
      edges: edges.value,
      viewport: viewport.value
    }
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'blueprint.json'
    a.click()
    URL.revokeObjectURL(url)
    console.log('Blueprint exported')
  }

  // 复制选中的节点
  function copySelectedNodes() {
    if (selectedNodes.value.length === 0) {
      console.log('No nodes selected')
      return
    }

    const nodesToCopy = nodes.value.filter(node => selectedNodes.value.includes(node.id))
    const edgesToCopy = edges.value.filter(edge =>
      selectedNodes.value.includes(edge.source) && selectedNodes.value.includes(edge.target)
    )

    const clipboardData = {
      nodes: nodesToCopy,
      edges: edgesToCopy
    }

    // 复制到剪贴板
    const json = JSON.stringify(clipboardData)
    navigator.clipboard.writeText(json).then(() => {
      console.log('Copied', nodesToCopy.length, 'nodes and', edgesToCopy.length, 'edges')
    }).catch(err => {
      console.error('Failed to copy:', err)
    })
  }

  // 粘贴节点
  function pasteNodes() {
    navigator.clipboard.readText().then(json => {
      try {
        const data = JSON.parse(json)

        if (data.nodes && Array.isArray(data.nodes)) {
          // 创建新 ID 映射
          const idMap = new Map<string, string>()

          // 添加节点（带偏移）
          const newNodes = data.nodes.map((node: any) => {
            const newId = `${node.id}_copy_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
            idMap.set(node.id, newId)

            return {
              ...node,
              id: newId,
              position: {
                x: node.position.x + 50,
                y: node.position.y + 50
              },
              selected: true
            }
          })

          // 添加边（更新 ID）
          const newEdges = (data.edges || []).map((edge: any) => {
            return {
              ...edge,
              id: `${edge.id}_copy_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
              source: idMap.get(edge.source) || edge.source,
              target: idMap.get(edge.target) || edge.target
            }
          })

          // 清除当前选择
          deselectAll()

          // 添加到画布
          nodes.value = [...nodes.value, ...newNodes]
          edges.value = [...edges.value, ...newEdges]

          // 选择新粘贴的节点
          selectedNodes.value = newNodes.map((n: any) => n.id)

          // 保存历史
          saveHistory()

          console.log('Pasted', newNodes.length, 'nodes and', newEdges.length, 'edges')
        }
      } catch (err) {
        console.error('Failed to paste:', err)
      }
    }).catch(err => {
      console.error('Failed to read clipboard:', err)
    })
  }

  // 居中视图
  function centerView() {
    if (vueFlowAPI?.setViewport) {
      vueFlowAPI.setViewport({ x: 0, y: 0, zoom: 1 })
    } else {
      viewport.value = { x: 0, y: 0, zoom: 1 }
    }
  }

  // 适合视图
  function fitView() {
    if (vueFlowAPI?.fitView) {
      vueFlowAPI.fitView({ padding: 0.1 })
    } else {
      console.log('Fit view - Vue Flow API not available')
    }
  }

  // 放大
  function zoomIn() {
    if (vueFlowAPI?.viewport) {
      const currentZoom = vueFlowAPI.viewport.value.zoom || 1
      vueFlowAPI.setViewport({ x: vueFlowAPI.viewport.value.x, y: vueFlowAPI.viewport.value.y, zoom: Math.min(currentZoom + 0.1, 4) })
    } else {
      viewport.value.zoom = Math.min(viewport.value.zoom + 0.1, 4)
    }
  }

  // 缩小
  function zoomOut() {
    if (vueFlowAPI?.viewport) {
      const currentZoom = vueFlowAPI.viewport.value.zoom || 1
      vueFlowAPI.setViewport({ x: vueFlowAPI.viewport.value.x, y: vueFlowAPI.viewport.value.y, zoom: Math.max(currentZoom - 0.1, 0.1) })
    } else {
      viewport.value.zoom = Math.max(viewport.value.zoom - 0.1, 0.1)
    }
  }

  // 重置缩放
  function resetZoom() {
    if (vueFlowAPI?.viewport) {
      vueFlowAPI.setViewport({ x: vueFlowAPI.viewport.value.x, y: vueFlowAPI.viewport.value.y, zoom: 1 })
    } else {
      viewport.value.zoom = 1
    }
  }

  // 设置视口
  function setViewport(newViewport: { x: number; y: number; zoom: number }) {
    viewport.value = { ...newViewport }
  }

  // 设置 Vue Flow API 引用
  function setVueFlowAPI(api: any) {
    vueFlowAPI = api
  }

  // 搜索节点
  function searchNodes(query: string) {
    console.log('Search nodes:', query)
  }

  /**
   * 从 NodeRegistry 获取节点的代码生成器
   * 使用节点定义中的 codeGenerator
   */
  function getNodeCodeGenerator(nodeType: string): ((context: any) => any) | undefined {
    const nodeDef = nodeRegistry.getNode(nodeType)
    return nodeDef?.codeGenerator
  }

  /**
   * 从 NodeRegistry 获取节点的值生成器
   * 用于生成数据节点的表达式
   */
  function getNodeValueGeneratorFromRegistry(nodeType: string) {
    const nodeDef = nodeRegistry.getNode(nodeType)
    return (nodeDef as any)?.valueGenerator
  }

  /**
   * 编译蓝图 - 将节点图转换为 ES6 JavaScript 代码
   * 使用 NodeRegistry 中的节点定义自动生成代码
   */
  function compile(): string {
    try {
      console.log('Compiling blueprint...')

      // 找到所有事件节点（开始节点）
      const eventNodes = nodes.value.filter(node =>
        node.data.nodeType === 'event_begin' || node.data.nodeType === 'event_tick'
      )

      if (eventNodes.length === 0) {
        console.warn('No event nodes found')
        return generateCode('', eventNodes)
      }

      // 为每个事件节点生成完整的执行流代码
      const eventCodes = eventNodes.map(eventNode => {
        const methodName = getNodeCodeName(eventNode.data.label)
        const description = eventNode.data.nodeType === 'event_begin' ? 'Begin Event - 蓝图开始执行' : 'Tick Event - 每帧执行'

        // 找到连接到事件节点的第一个节点
        const firstEdge = edges.value.find(edge =>
          edge.source === eventNode.id && edge.sourceHandle === 'exec'
        )

        let bodyCode = '    // TODO: 连接到此节点的代码将在这里执行'
        if (firstEdge) {
          const firstNode = nodes.value.find(n => n.id === firstEdge.target)
          if (firstNode) {
            bodyCode = generateNodeExecutionFlow(firstNode, new Set(), '    ')
          }
        }

        // Tick 事件节点需要 deltaTime 参数
        const params = eventNode.data.nodeType === 'event_tick' ? 'deltaTime' : ''

        return `  /**
   * ${description}
   */
  async ${methodName}(${params}) {
${bodyCode}
  }`
      })

      const body = eventCodes.join('\n\n')
      const code = generateCode(body, eventNodes)

      compilationStatus.value = 'success'
      lastCompileTime.value = Date.now()
      console.log('Compilation completed')

      return code
    } catch (error) {
      compilationStatus.value = 'error'
      console.error('Compilation error:', error)
      throw error
    }
  }

  /**
   * @deprecated 已废弃,使用 NodeRegistry 中的 codeGenerator 替代
   * 以下代码生成器已不再使用,保留用于参考
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateEventNodeCode(node: any, visited: Set<string>): string {
    const nodeName = getNodeCodeName(node.data.label)

    // 找到连接到事件节点的下一个节点
    const connectedEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'exec'
    )

    let executionCode = '// No connected node'
    if (connectedEdge) {
      const nextNode = nodes.value.find(n => n.id === connectedEdge.target)
      if (nextNode) {
        executionCode = generateExecutionFlow(nextNode, visited)
      }
    }

    return `${nodeName}() {
${indent(executionCode, 2)}
}`
  }

  /**
   * 生成序列节点代码
   * 输入: exec (执行流)
   * 输出: exec (执行流)
   * 代码模板: 直接连接下一个节点
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateSequenceCode(node: any, visited: Set<string>): string {
    const nextEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'exec'
    )

    if (!nextEdge) return '// Sequence: end of chain'

    const nextNode = nodes.value.find(n => n.id === nextEdge.target)
    if (!nextNode) return '// Sequence: invalid connection'

    return generateExecutionFlow(nextNode, visited)
  }

  /**
   * 生成 For 循环节点代码
   * 输入: index (循环次数, 可选), exec (执行流)
   * 输出: exec (循环体), completed (循环完成), index (当前索引)
   * 代码模板: for (let i = 0; i < count; i++) { ... }
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateForLoopCode(node: any, visited: Set<string>): string {
    // 获取循环次数
    let loopCount = '10' // 默认值
    const indexInputEdge = edges.value.find(edge =>
      edge.target === node.id && edge.targetHandle === 'index'
    )
    if (indexInputEdge) {
      loopCount = getNodeValueExpression(indexInputEdge.source)
    }

    const loopVar = 'i' // 循环变量名

    // 找到循环体
    let loopBody = '// Empty loop'
    const loopEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'exec'
    )
    if (loopEdge) {
      const loopNode = nodes.value.find(n => n.id === loopEdge.target)
      if (loopNode) {
        loopBody = generateExecutionFlow(loopNode, new Set(visited))
      }
    }

    // 找到循环完成后的代码
    let afterLoop = ''
    const completedEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'completed'
    )
    if (completedEdge) {
      const afterNode = nodes.value.find(n => n.id === completedEdge.target)
      if (afterNode) {
        afterLoop = '\n' + generateExecutionFlow(afterNode, visited)
      }
    }

    return `for (let ${loopVar} = 0; ${loopVar} < ${loopCount}; ${loopVar}++) {
${indent(loopBody, 2)}
}${afterLoop}`
  }

  /**
   * 生成分支节点代码
   * 输入: condition (布尔条件), exec (执行流)
   * 输出: true (条件为真), false (条件为假)
   * 代码模板: if (condition) { ... } else { ... }
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateBranchCode(node: any, visited: Set<string>): string {
    // 获取条件表达式
    let condition = 'true'
    const conditionEdge = edges.value.find(edge =>
      edge.target === node.id && edge.targetHandle === 'condition'
    )
    if (conditionEdge) {
      condition = getNodeValueExpression(conditionEdge.source)
    }

    // 获取 true 分支
    let trueBranch = '// True branch: empty'
    const trueEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'true'
    )
    if (trueEdge) {
      const trueNode = nodes.value.find(n => n.id === trueEdge.target)
      if (trueNode) {
        trueBranch = generateExecutionFlow(trueNode, new Set(visited))
      }
    }

    // 获取 false 分支
    let falseBranch = '// False branch: empty'
    const falseEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'false'
    )
    if (falseEdge) {
      const falseNode = nodes.value.find(n => n.id === falseEdge.target)
      if (falseNode) {
        falseBranch = generateExecutionFlow(falseNode, new Set(visited))
      }
    }

    return `if (${condition}) {
${indent(trueBranch, 2)}
} else {
${indent(falseBranch, 2)
}`
  }

  /**
   * 生成变量设置节点代码
   * 输入: value (值), exec (执行流)
   * 输出: exec (执行流)
   * 代码模板: const varName = value;
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateVarSetCode(node: any, visited: Set<string>): string {
    // 获取变量值表达式
    let valueExpr = 'null'
    const valueEdge = edges.value.find(edge =>
      edge.target === node.id && edge.targetHandle === 'value'
    )
    if (valueEdge) {
      valueExpr = getNodeValueExpression(valueEdge.source)
    }

    // 获取变量名（使用节点ID生成唯一变量名）
    const varName = `var_${node.id.replace(/[^a-z0-9]/gi, '_')}`

    // 找到下一个执行节点
    let nextCode = ''
    const execEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'exec'
    )
    if (execEdge) {
      const nextNode = nodes.value.find(n => n.id === execEdge.target)
      if (nextNode) {
        nextCode = '\n' + generateExecutionFlow(nextNode, visited)
      }
    }

    return `const ${varName} = ${valueExpr};${nextCode}`
  }

  /**
   * 生成打印节点代码
   * 输入: message (字符串), exec (执行流)
   * 输出: exec (执行流)
   * 代码模板: console.log(message);
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generatePrintCode(node: any, visited: Set<string>): string {
    // 获取消息表达式
    let messageExpr = '""'
    const messageEdge = edges.value.find(edge =>
      edge.target === node.id && edge.targetHandle === 'message'
    )
    if (messageEdge) {
      messageExpr = getNodeValueExpression(messageEdge.source)
    }

    // 找到下一个执行节点
    let nextCode = ''
    const execEdge = edges.value.find(edge =>
      edge.source === node.id && edge.sourceHandle === 'exec'
    )
    if (execEdge) {
      const nextNode = nodes.value.find(n => n.id === execEdge.target)
      if (nextNode) {
        nextCode = '\n' + generateExecutionFlow(nextNode, visited)
      }
    }

    return `console.log(${messageExpr});${nextCode}`
  }

  /**
   * 生成返回节点代码
   * 输入: value (值, 可选), exec (执行流)
   * 输出: 无
   * 代码模板: return value;
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateReturnCode(node: any, _visited: Set<string>): string {
    // 获取返回值表达式
    let valueExpr = ''
    const valueEdge = edges.value.find(edge =>
      edge.target === node.id && edge.targetHandle === 'value'
    )
    if (valueEdge) {
      valueExpr = ' ' + getNodeValueExpression(valueEdge.source)
    }

    return `return${valueExpr};`
  }

  /**
   * 生成执行流代码（递归遍历节点图）
   * 使用 NodeRegistry 中的节点定义自动生成
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateExecutionFlow(node: any, visited: Set<string>): string {
    // 检查循环引用
    if (visited.has(node.id)) {
      return `// Loop detected at ${node.data.label}`
    }
    visited.add(node.id)

    const nodeType = node.data.nodeType

    // 如果是值节点（非执行流），返回空
    if (getNodeValueGeneratorFromRegistry(nodeType)) {
      return ''
    }

    // 使用对应的代码生成器
    const generator = getNodeCodeGenerator(nodeType)
    if (generator) {
      const context = { node, inputs: {}, outputs: {}, tempVarCounter: 0, visited, imports: new Map() }
      const result = generator(context)
      return result.code || `// ${node.data.label}: no code generated`
    }

    return `// ${node.data.label}: not implemented`
  }

  /**
   * 生成节点执行流代码
   * 递归生成从当前节点开始的所有执行流代码
   */
  function generateNodeExecutionFlow(node: any, visited: Set<string>, indent: string = '    '): string {
    // 检查循环引用
    if (visited.has(node.id)) {
      return `${indent}// Loop detected at ${node.data.label}\n`
    }
    visited.add(node.id)

    const nodeType = node.data.nodeType

    // 如果是值节点(非执行流),返回空
    if (getNodeValueGeneratorFromRegistry(nodeType)) {
      return ''
    }

    // 根据节点类型生成不同的代码
    switch (nodeType) {
      case 'event_begin':
      case 'event_tick':
        // 事件节点由 compile() 处理,这里不处理
        return ''

      case 'flow_sequence': {
        // 序列节点:找到下一个节点并继续执行
        const nextEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'exec'
        )
        if (!nextEdge) return `${indent}// Sequence: end of chain\n`

        const nextNode = nodes.value.find(n => n.id === nextEdge.target)
        if (!nextNode) return `${indent}// Sequence: invalid connection\n`

        return generateNodeExecutionFlow(nextNode, new Set(visited), indent)
      }

      case 'flow_for_loop': {
        // For 循环节点
        let loopCount = '10' // 默认值
        const countEdge = edges.value.find(edge =>
          edge.target === node.id && edge.targetHandle === 'count'
        )
        if (countEdge) {
          loopCount = getNodeValueExpression(countEdge.source) || '10'
        }

        // 找到循环体节点
        let loopBody = `${indent}  // TODO: 循环体为空\n`
        const loopEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'exec_out'
        )
        if (loopEdge) {
          const loopNode = nodes.value.find(n => n.id === loopEdge.target)
          if (loopNode) {
            loopBody = generateNodeExecutionFlow(loopNode, new Set(visited), indent + '  ')
          }
        }

        // 找到循环完成后的节点
        let afterLoop = ''
        const completedEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'completed'
        )
        if (completedEdge) {
          const afterNode = nodes.value.find(n => n.id === completedEdge.target)
          if (afterNode) {
            afterLoop = generateNodeExecutionFlow(afterNode, new Set(visited), indent)
          }
        }

        return `${indent}for (let i = 0; i < ${loopCount}; i++) {\n${loopBody}${indent}}\n${afterLoop}`
      }

      case 'io_print':
      case 'print': {
        // 打印节点
        let messageExpr = '""'
        const messageEdge = edges.value.find(edge =>
          edge.target === node.id && edge.targetHandle === 'message'
        )
        if (messageEdge) {
          messageExpr = getNodeValueExpression(messageEdge.source, messageEdge.targetHandle) || '""'
        }

        // 找到下一个节点
        let nextCode = ''
        const nextEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'exec_out'
        )
        if (nextEdge) {
          const nextNode = nodes.value.find(n => n.id === nextEdge.target)
          if (nextNode) {
            nextCode = generateNodeExecutionFlow(nextNode, new Set(visited), indent)
          }
        }

        return `${indent}console.log(${messageExpr});\n${nextCode}`
      }

      case 'data_var_set': {
        // 变量设置节点
        const varName = node.data.varName || 'var_' + node.id.replace(/[^a-z0-9]/gi, '_')
        let valueExpr = 'null'
        const valueEdge = edges.value.find(edge =>
          edge.target === node.id && edge.targetHandle === 'value'
        )
        if (valueEdge) {
          valueExpr = getNodeValueExpression(valueEdge.source) || 'null'
        }

        // 找到下一个节点
        let nextCode = ''
        const nextEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'exec'
        )
        if (nextEdge) {
          const nextNode = nodes.value.find(n => n.id === nextEdge.target)
          if (nextNode) {
            nextCode = generateNodeExecutionFlow(nextNode, new Set(visited), indent)
          }
        }

        return `${indent}const ${varName} = ${valueExpr};\n${nextCode}`
      }

      case 'flow_branch': {
        // 分支节点
        let condition = 'true'
        const conditionEdge = edges.value.find(edge =>
          edge.target === node.id && edge.targetHandle === 'condition'
        )
        if (conditionEdge) {
          condition = getNodeValueExpression(conditionEdge.source) || 'true'
        }

        // True 分支
        let trueBranch = `${indent}  // True branch: empty\n`
        const trueEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'true'
        )
        if (trueEdge) {
          const trueNode = nodes.value.find(n => n.id === trueEdge.target)
          if (trueNode) {
            trueBranch = generateNodeExecutionFlow(trueNode, new Set(visited), indent + '  ')
          }
        }

        // False 分支
        let falseBranch = `${indent}  // False branch: empty\n`
        const falseEdge = edges.value.find(edge =>
          edge.source === node.id && edge.sourceHandle === 'false'
        )
        if (falseEdge) {
          const falseNode = nodes.value.find(n => n.id === falseEdge.target)
          if (falseNode) {
            falseBranch = generateNodeExecutionFlow(falseNode, new Set(visited), indent + '  ')
          }
        }

        return `${indent}if (${condition}) {\n${trueBranch}${indent}} else {\n${falseBranch}${indent}}\n`
      }

      case 'data_var_get': {
        // 变量获取节点 - 只返回值,不生成执行代码
        return ''
      }

      default:
        return `${indent}// ${node.data.label}: not implemented\n`
    }
  }

  /**
   * 获取节点的值表达式
   * 使用 NodeRegistry 中的 valueGenerator
   */
  function getNodeValueExpression(nodeId: string, sourcePin?: string): string {
    const node = nodes.value.find(n => n.id === nodeId)
    if (!node) return 'null'

    const nodeType = node.data.nodeType

    // 特殊处理 For Loop 节点的索引输出
    if (nodeType === 'flow_for_loop' && sourcePin === 'index') {
      return 'i'
    }

    const generator = getNodeValueGeneratorFromRegistry(nodeType)

    if (generator) {
      return generator(node, (nodeId: string, pinId: string) => {
        // 辅助函数:获取节点指定 pin 的值
        return getPinValue(nodeId, pinId)
      })
    }

    return 'null'
  }

  // ==================== 数据节点值生成器 ====================

  /**
   * 字符串节点: 返回字符串值
   * 代码模板: "value"
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateStringValue(node: any): string {
    const value = (node.data as any).value || ''
    return JSON.stringify(value)
  }

  /**
   * 数字节点: 返回数字值
   * 代码模板: 123
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateNumberValue(node: any): string {
    const value = (node.data as any).value
    return String(value !== undefined ? value : 0)
  }

  /**
   * 布尔节点: 返回布尔值
   * 代码模板: true/false
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateBooleanValue(node: any): string {
    const value = (node.data as any).value
    return value ? 'true' : 'false'
  }

  /**
   * 数组节点: 返回数组值
   * 代码模板: [1, 2, 3]
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateArrayValue(node: any): string {
    const value = (node.data as any).value || []
    return JSON.stringify(value)
  }

  // ==================== 表达式节点值生成器 ====================

  /**
   * 数学运算表达式
   * 代码模板: (a + b)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateMathExpression(node: any, operator: string): string {
    const aExpr = getPinValue(node.id, 'a') || '0'
    const bExpr = getPinValue(node.id, 'b') || '0'
    return `(${aExpr} ${operator} ${bExpr})`
  }

  /**
   * 比较表达式
   * 代码模板: (a === b)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateCompareExpression(node: any): string {
    const aExpr = getPinValue(node.id, 'a') || 'null'
    const bExpr = getPinValue(node.id, 'b') || 'null'
    return `(${aExpr} === ${bExpr})`
  }

  /**
   * 类型转换表达式
   * 代码模板: String(value)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateConvertExpression(node: any, type: 'String' | 'Number' | 'Boolean'): string {
    const valueExpr = getPinValue(node.id, 'input') || 'null'
    return `${type}(${valueExpr})`
  }

  /**
   * 变量获取表达式
   * 代码模板: var_nodeId
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateVarGetExpression(node: any): string {
    // 找到对应的 var_set 节点
    const varName = `var_${node.id.replace(/[^a-z0-9]/gi, '_')}`
    return varName
  }

  /**
   * 获取 Pin 的值表达式
   */
  function getPinValue(nodeId: string, pinId: string): string | null {
    const edge = edges.value.find(e => e.source === nodeId && e.sourceHandle === pinId)
    if (!edge) return null
    return getNodeValueExpression(edge.target, edge.targetHandle)
  }

  // ==================== 工具函数 ====================

  /**
   * 生成最终的 JavaScript 代码
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function generateCode(body: string, eventNodes: any[]): string {
    const eventNames = eventNodes.map(n => getNodeCodeName(n.data.label)).join(', ')

    // 事件调用列表
    const eventCalls = eventNodes.map(n => `    this.${getNodeCodeName(n.data.label)}();`).join('\n')

    return `/**
 * Auto-generated code from WeaveGraph
 * Generated at: ${new Date().toISOString()}
 * Events: ${eventNames}
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
${eventCalls || '    // No events defined'}
  }

${body}
}

// Create blueprint instance
const blueprint = new Blueprint()
`
  }

  /**
   * 获取节点代码名称（转换为合法的 JavaScript 标识符）
   */
  function getNodeCodeName(label: string): string {
    return label
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/^(\d)/, '_$1')
  }

  /**
   * 缩进代码
   */
  function indent(code: string, spaces: number): string {
    const indentStr = ' '.repeat(spaces)
    return code.split('\n').map(line => indentStr + line).join('\n')
  }

  /**
   * 导出代码
   */
  function exportCode() {
    try {
      const code = compile()

      const blob = new Blob([code], { type: 'text/javascript;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'blueprint.js'
      a.click()
      URL.revokeObjectURL(url)

      console.log('Code exported successfully')
      return code
    } catch (error) {
      console.error('Export code error:', error)
      throw error
    }
  }

  /**
   * 运行蓝图
   */
  function run() {
    try {
      console.log('Running blueprint...')

      const code = compile()

      // 创建沙箱环境执行代码
      const sandbox = {
        console: {
          log: (...args: any[]) => {
            console.log('[Blueprint]', ...args)
          },
          error: (...args: any[]) => {
            console.error('[Blueprint]', ...args)
          },
          warn: (...args: any[]) => {
            console.warn('[Blueprint]', ...args)
          }
        }
      }

      // 使用 Function 构造器执行代码
      const factory = new Function('sandbox', `
        with (sandbox) {
          ${code}
        }
      `)

      factory(sandbox)

      console.log('Blueprint executed successfully')
    } catch (error) {
      console.error('Run blueprint error:', error)
      compilationStatus.value = 'error'
      throw error
    }
  }

  // 切换左侧面板
  function toggleLeftPanel() {
    leftPanelVisible.value = !leftPanelVisible.value
  }

  // 切换右侧面板
  function toggleRightPanel() {
    rightPanelVisible.value = !rightPanelVisible.value
  }

  return {
    nodes,
    edges,
    selectedNodes,
    selectedEdges,
    viewport,
    leftPanelVisible,
    rightPanelVisible,
    isCompiling,
    compilationStatus,
    lastCompileTime,
    cursorPosition,
    addNode,
    removeNode,
    addConnection,
    validateConnection,
    removeEdge,
    selectNode,
    deselectAll,
    updateNodePosition,
    deleteSelectedNodes,
    duplicateNode,
    setViewport,
    setVueFlowAPI,
    saveBlueprint,
    undo,
    redo,
    newBlueprint,
    exportBlueprint,
    exportCode,
    copySelectedNodes,
    pasteNodes,
    centerView,
    fitView,
    zoomIn,
    zoomOut,
    resetZoom,
    searchNodes,
    compile,
    run,
    getNodeDefinition,
    toggleLeftPanel,
    toggleRightPanel,
    getPinDataType,
    createTypeConversionConnection,
    canConnectPins,
    selectEdge,
    deleteNode
  }
})

