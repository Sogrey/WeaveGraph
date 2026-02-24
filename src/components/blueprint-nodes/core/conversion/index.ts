/**
 * 类型转换节点定义
 * 包含 6 个类型转换节点
 *
 * @category Conversion
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Number → String 节点定义
 * 将数字转换为字符串
 *
 * @description 将数字转换为字符串
 */
export const numberToStringNodeDefinition: NodeDefinition = {
  id: 'convert_number_to_string',
  displayName: 'Number → String',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将数字转换为字符串',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Number, required: true, description: '数字值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.String, description: '字符串值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || '0'
    return `String(${value})`
  }
}

/**
 * String → Number 节点定义
 * 将字符串转换为数字
 *
 * @description 将字符串转换为数字
 */
export const stringToNumberNodeDefinition: NodeDefinition = {
  id: 'convert_string_to_number',
  displayName: 'String → Number',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将字符串转换为数字',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.String, required: true, description: '字符串值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '数字值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || '"0"'
    return `Number(${value})`
  }
}

/**
 * Boolean → String 节点定义
 * 将布尔值转换为字符串
 *
 * @description 将布尔值转换为字符串
 */
export const booleanToStringNodeDefinition: NodeDefinition = {
  id: 'convert_boolean_to_string',
  displayName: 'Boolean → String',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将布尔值转换为字符串',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Boolean, required: true, description: '布尔值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.String, description: '字符串值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || 'false'
    return `String(${value})`
  }
}

/**
 * String → Boolean 节点定义
 * 将字符串转换为布尔值
 *
 * @description 将字符串转换为布尔值
 */
export const stringToBooleanNodeDefinition: NodeDefinition = {
  id: 'convert_string_to_boolean',
  displayName: 'String → Boolean',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将字符串转换为布尔值',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.String, required: true, description: '字符串值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Boolean, description: '布尔值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || '""'
    return `Boolean(${value})`
  }
}

/**
 * Number → Boolean 节点定义
 * 将数字转换为布尔值
 *
 * @description 将数字转换为布尔值
 */
export const numberToBooleanNodeDefinition: NodeDefinition = {
  id: 'convert_number_to_boolean',
  displayName: 'Number → Boolean',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将数字转换为布尔值',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Number, required: true, description: '数字值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Boolean, description: '布尔值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || '0'
    return `Boolean(${value})`
  }
}

/**
 * Boolean → Number 节点定义
 * 将布尔值转换为数字
 *
 * @description 将布尔值转换为数字
 */
export const booleanToNumberNodeDefinition: NodeDefinition = {
  id: 'convert_boolean_to_number',
  displayName: 'Boolean → Number',
  category: NodeCategory.Conversion,
  nodeType: NodeType.Operator,
  description: '将布尔值转换为数字',
  inputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Boolean, required: true, description: '布尔值' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '数字值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const value = getPinValue(_node.id, 'value') || 'false'
    return `Number(${value})`
  }
}
