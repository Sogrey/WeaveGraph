import { ref, nextTick } from 'vue'
import { defineStore } from 'pinia'
import { EDGE_CONFIG, getNodeTypeColor, getDataTypeColor } from '@/config/blueprint'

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

    const newNode = {
      id: `node_${Date.now()}`,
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

  function getPinInputs(type: string): any[] {

    const pinInputs: Record<string, any[]> = {
      'event_begin': [],
      'event_tick': [],
      'flow_branch': [
        { id: 'condition', name: 'Condition', type: 'data', dataType: 'boolean', required: true },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'flow_for_loop': [
        { id: 'index', name: 'Index', type: 'data', dataType: 'number', required: false },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'flow_sequence': [],
      'flow_if': [
        { id: 'condition', name: 'Condition', type: 'data', dataType: 'boolean', required: true },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'math_add': [
        { id: 'a', name: 'A', type: 'data', dataType: 'number', required: true },
        { id: 'b', name: 'B', type: 'data', dataType: 'number', required: true }
      ],
      'math_subtract': [
        { id: 'a', name: 'A', type: 'data', dataType: 'number', required: true },
        { id: 'b', name: 'B', type: 'data', dataType: 'number', required: true }
      ],
      'math_multiply': [
        { id: 'a', name: 'A', type: 'data', dataType: 'number', required: true },
        { id: 'b', name: 'B', type: 'data', dataType: 'number', required: true }
      ],
      'math_divide': [
        { id: 'a', name: 'A', type: 'data', dataType: 'number', required: true },
        { id: 'b', name: 'B', type: 'data', dataType: 'number', required: true }
      ],
      'math_compare': [
        { id: 'a', name: 'A', type: 'data', dataType: 'any', required: true },
        { id: 'b', name: 'B', type: 'data', dataType: 'any', required: true }
      ],
      'var_get': [],
      'var_set': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'any', required: true },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'var_create': [
        { id: 'initialValue', name: 'Initial Value', type: 'data', dataType: 'any', required: false }
      ],
      'print': [
        { id: 'message', name: 'Message', type: 'data', dataType: 'string', required: true },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'return': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'any', required: false },
        { id: 'exec', name: 'Exec', type: 'execution', required: true }
      ],
      'comment': [],
      'data_string': [],
      'data_number': [],
      'data_boolean': [],
      'data_array': [],
      'convert_number_to_string': [
        { id: 'input', name: 'Number', type: 'data', dataType: 'number', required: true }
      ],
      'convert_string_to_number': [
        { id: 'input', name: 'String', type: 'data', dataType: 'string', required: true }
      ],
      'convert_boolean_to_string': [
        { id: 'input', name: 'Boolean', type: 'data', dataType: 'boolean', required: true }
      ],
      'convert_string_to_boolean': [
        { id: 'input', name: 'String', type: 'data', dataType: 'string', required: true }
      ],
      'convert_number_to_boolean': [
        { id: 'input', name: 'Number', type: 'data', dataType: 'number', required: true }
      ],
      'convert_boolean_to_number': [
        { id: 'input', name: 'Boolean', type: 'data', dataType: 'boolean', required: true }
      ]
    }
    return pinInputs[type] || []
  }

  // 获取输出端点

  function getPinOutputs(type: string): any[] {

    const pinOutputs: Record<string, any[]> = {
      'event_begin': [
        { id: 'exec', name: 'Exec', type: 'execution' }
      ],
      'event_tick': [
        { id: 'exec', name: 'Exec', type: 'execution' }
      ],
      'flow_branch': [
        { id: 'true', name: 'True', type: 'execution' },
        { id: 'false', name: 'False', type: 'execution' }
      ],
      'flow_for_loop': [
        { id: 'exec', name: 'Exec', type: 'execution' },
        { id: 'completed', name: 'Completed', type: 'execution' },
        { id: 'index', name: 'Index', type: 'data', dataType: 'number' }
      ],
      'flow_sequence': [
        { id: 'exec', name: 'Exec', type: 'execution' }
      ],
      'flow_if': [
        { id: 'true', name: 'True', type: 'execution' },
        { id: 'false', name: 'False', type: 'execution' }
      ],
      'math_add': [
        { id: 'result', name: 'Result', type: 'data', dataType: 'number' }
      ],
      'math_subtract': [
        { id: 'result', name: 'Result', type: 'data', dataType: 'number' }
      ],
      'math_multiply': [
        { id: 'result', name: 'Result', type: 'data', dataType: 'number' }
      ],
      'math_divide': [
        { id: 'result', name: 'Result', type: 'data', dataType: 'number' }
      ],
      'math_compare': [
        { id: 'result', name: 'Result', type: 'data', dataType: 'boolean' }
      ],
      'var_get': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'any' }
      ],
      'var_set': [
        { id: 'exec', name: 'Exec', type: 'execution' }
      ],
      'var_create': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'any' }
      ],
      'print': [
        { id: 'exec', name: 'Exec', type: 'execution' }
      ],
      'return': [],
      'comment': [],
      'data_string': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'string' }
      ],
      'data_number': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'number' }
      ],
      'data_boolean': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'boolean' }
      ],
      'data_array': [
        { id: 'value', name: 'Value', type: 'data', dataType: 'array' }
      ],
      'convert_number_to_string': [
        { id: 'output', name: 'String', type: 'data', dataType: 'string' }
      ],
      'convert_string_to_number': [
        { id: 'output', name: 'Number', type: 'data', dataType: 'number' }
      ],
      'convert_boolean_to_string': [
        { id: 'output', name: 'String', type: 'data', dataType: 'string' }
      ],
      'convert_string_to_boolean': [
        { id: 'output', name: 'Boolean', type: 'data', dataType: 'boolean' }
      ],
      'convert_number_to_boolean': [
        { id: 'output', name: 'Boolean', type: 'data', dataType: 'boolean' }
      ],
      'convert_boolean_to_number': [
        { id: 'output', name: 'Number', type: 'data', dataType: 'number' }
      ]
    }
    return pinOutputs[type] || []
  }

  // 获取节点标签
  function getNodeLabel(type: string): string {
    const labels: Record<string, string> = {
      'event_begin': 'Begin',
      'event_tick': 'Tick',
      'flow_branch': 'Branch',
      'flow_for_loop': 'For Loop',
      'flow_sequence': 'Sequence',
      'flow_if': 'If',
      'math_add': 'Add (+)',
      'math_subtract': 'Subtract (-)',
      'math_multiply': 'Multiply (*)',
      'math_divide': 'Divide (/)',
      'math_compare': 'Compare',
      'var_get': 'Get Variable',
      'var_set': 'Set Variable',
      'var_create': 'Create Variable',
      'print': 'Print',
      'return': 'Return',
      'comment': 'Comment',
      'data_string': 'String',
      'data_number': 'Number',
      'data_boolean': 'Boolean',
      'data_array': 'Array',
      'convert_number_to_string': 'Number → String',
      'convert_string_to_number': 'String → Number',
      'convert_boolean_to_string': 'Boolean → String',
      'convert_string_to_boolean': 'String → Boolean',
      'convert_number_to_boolean': 'Number → Boolean',
      'convert_boolean_to_number': 'Boolean → Number'
    }
    return labels[type] || type
  }

  // 获取节点输入端点

  function getNodeInputs(type: string): any[] {
    return []
  }

  // 获取节点输出端点

  function getNodeOutputs(type: string): any[] {
    return []
  }

  // 获取节点定义

  function getNodeDefinition(type: string): any {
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
      'convert_number_to_string': 'operator',
      'convert_string_to_number': 'operator',
      'convert_boolean_to_string': 'operator',
      'convert_string_to_boolean': 'operator',
      'convert_number_to_boolean': 'operator',
      'convert_boolean_to_number': 'operator',
    }

    const nodeType = nodeTypeMap[type] || 'default'
    const color = getNodeTypeColor(nodeType)


    const definitions: Record<string, any> = {
      'event_begin': { label: 'Begin', color, category: 'events', nodeType },
      'event_tick': { label: 'Tick', color, category: 'events', nodeType },
      'flow_branch': { label: 'Branch', color, category: 'flow', nodeType },
      'flow_for_loop': { label: 'For Loop', color, category: 'flow', nodeType },
      'flow_sequence': { label: 'Sequence', color, category: 'flow', nodeType },
      'flow_if': { label: 'If', color, category: 'flow', nodeType },
      'math_add': { label: 'Add (+)', color, category: 'operators', nodeType },
      'math_subtract': { label: 'Subtract (-)', color, category: 'operators', nodeType },
      'math_multiply': { label: 'Multiply (*)', color, category: 'operators', nodeType },
      'math_divide': { label: 'Divide (/)', color, category: 'operators', nodeType },
      'math_compare': { label: 'Compare', color, category: 'operators', nodeType },
      'var_get': { label: 'Get Variable', color, category: 'variables', nodeType },
      'var_set': { label: 'Set Variable', color, category: 'variables', nodeType },
      'var_create': { label: 'Create Variable', color, category: 'variables', nodeType },
      'print': { label: 'Print', color, category: 'common', nodeType },
      'return': { label: 'Return', color, category: 'common', nodeType },
      'comment': { label: 'Comment', color, category: 'common', nodeType },
      'data_string': { label: 'String', color, category: 'data', nodeType },
      'data_number': { label: 'Number', color, category: 'data', nodeType },
      'data_boolean': { label: 'Boolean', color, category: 'data', nodeType },
      'data_array': { label: 'Array', color, category: 'data', nodeType },
      'convert_number_to_string': { label: 'Number → String', color, category: 'operators', nodeType },
      'convert_string_to_number': { label: 'String → Number', color, category: 'operators', nodeType },
      'convert_boolean_to_string': { label: 'Boolean → String', color, category: 'operators', nodeType },
      'convert_string_to_boolean': { label: 'String → Boolean', color, category: 'operators', nodeType },
      'convert_number_to_boolean': { label: 'Number → Boolean', color, category: 'operators', nodeType },
      'convert_boolean_to_number': { label: 'Boolean → Number', color, category: 'operators', nodeType },
    }

    return definitions[type] || {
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
      id: `edge_${Date.now()}`,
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

      // 等待下一个 tick，确保 Vue Flow 已经处理新节点
      nextTick(() => {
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

  // 导出代码
  function exportCode() {
    // TODO: 实现代码导出
    console.log('Export code')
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

  // 编译
  function compile() {
    console.log('Compile blueprint')
  }

  // 运行
  function run() {
    console.log('Run blueprint')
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

