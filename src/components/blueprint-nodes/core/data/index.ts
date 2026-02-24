/**
 * 数据节点定义
 * 包含 String, Number, Boolean, Array 节点
 *
 * @category Data
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * String 节点定义
 * 字符串数据
 *
 * @description 字符串数据节点
 */
export const stringNodeDefinition: NodeDefinition = {
  id: 'data_string',
  displayName: 'String',
  category: NodeCategory.Data,
  nodeType: NodeType.Data,
  description: '字符串数据节点',
  inputs: [],
  outputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.String, description: '字符串值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (node: any) => {
    const value = (node.data as any)?.value || ''
    return JSON.stringify(String(value))
  }
}

/**
 * Number 节点定义
 * 数字数据
 *
 * @description 数字数据节点
 */
export const numberNodeDefinition: NodeDefinition = {
  id: 'data_number',
  displayName: 'Number',
  category: NodeCategory.Data,
  nodeType: NodeType.Data,
  description: '数字数据节点',
  inputs: [],
  outputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Number, description: '数字值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (node: any) => {
    const value = (node.data as any)?.value || 0
    return String(Number(value))
  }
}

/**
 * Boolean 节点定义
 * 布尔数据
 *
 * @description 布尔数据节点
 */
export const booleanNodeDefinition: NodeDefinition = {
  id: 'data_boolean',
  displayName: 'Boolean',
  category: NodeCategory.Data,
  nodeType: NodeType.Data,
  description: '布尔数据节点',
  inputs: [],
  outputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Boolean, description: '布尔值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (node: any) => {
    const value = (node.data as any)?.value || false
    return String(Boolean(value))
  }
}

/**
 * Array 节点定义
 * 数组数据
 *
 * @description 数组数据节点
 */
export const arrayNodeDefinition: NodeDefinition = {
  id: 'data_array',
  displayName: 'Array',
  category: NodeCategory.Data,
  nodeType: NodeType.Data,
  description: '数组数据节点',
  inputs: [],
  outputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Array, description: '数组值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (node: any) => {
    const value = (node.data as any)?.value || []
    return JSON.stringify(value)
  }
}
