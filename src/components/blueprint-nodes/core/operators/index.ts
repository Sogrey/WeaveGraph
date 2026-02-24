/**
 * 数学运算节点定义
 * 包含 Add, Subtract, Multiply, Divide, Compare 节点
 *
 * @category Operators
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Add 节点定义
 * 加法运算
 *
 * @description 计算两个数字的和
 */
export const addNodeDefinition: NodeDefinition = {
  id: 'math_add',
  displayName: 'Add (+)',
  category: NodeCategory.Operators,
  nodeType: NodeType.Operator,
  description: '计算两个数字的和',
  inputs: [
    { id: 'a', name: 'A', type: PinType.Data, dataType: DataType.Number, required: true, description: '第一个数字' },
    { id: 'b', name: 'B', type: PinType.Data, dataType: DataType.Number, required: true, description: '第二个数字' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '两数之和' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const a = getPinValue(_node.id, 'a') || '0'
    const b = getPinValue(_node.id, 'b') || '0'
    return `(${a} + ${b})`
  }
}

/**
 * Subtract 节点定义
 * 减法运算
 *
 * @description 计算两个数字的差
 */
export const subtractNodeDefinition: NodeDefinition = {
  id: 'math_subtract',
  displayName: 'Subtract (-)',
  category: NodeCategory.Operators,
  nodeType: NodeType.Operator,
  description: '计算两个数字的差',
  inputs: [
    { id: 'a', name: 'A', type: PinType.Data, dataType: DataType.Number, required: true, description: '被减数' },
    { id: 'b', name: 'B', type: PinType.Data, dataType: DataType.Number, required: true, description: '减数' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '两数之差' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const a = getPinValue(_node.id, 'a') || '0'
    const b = getPinValue(_node.id, 'b') || '0'
    return `(${a} - ${b})`
  }
}

/**
 * Multiply 节点定义
 * 乘法运算
 *
 * @description 计算两个数字的积
 */
export const multiplyNodeDefinition: NodeDefinition = {
  id: 'math_multiply',
  displayName: 'Multiply (*)',
  category: NodeCategory.Operators,
  nodeType: NodeType.Operator,
  description: '计算两个数字的积',
  inputs: [
    { id: 'a', name: 'A', type: PinType.Data, dataType: DataType.Number, required: true, description: '第一个数字' },
    { id: 'b', name: 'B', type: PinType.Data, dataType: DataType.Number, required: true, description: '第二个数字' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '两数之积' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const a = getPinValue(_node.id, 'a') || '0'
    const b = getPinValue(_node.id, 'b') || '0'
    return `(${a} * ${b})`
  }
}

/**
 * Divide 节点定义
 * 除法运算
 *
 * @description 计算两个数字的商
 */
export const divideNodeDefinition: NodeDefinition = {
  id: 'math_divide',
  displayName: 'Divide (/)',
  category: NodeCategory.Operators,
  nodeType: NodeType.Operator,
  description: '计算两个数字的商',
  inputs: [
    { id: 'a', name: 'A', type: PinType.Data, dataType: DataType.Number, required: true, description: '被除数' },
    { id: 'b', name: 'B', type: PinType.Data, dataType: DataType.Number, required: true, description: '除数' }
  ],
  outputs: [
    { id: 'result', name: 'Result', type: PinType.Data, dataType: DataType.Number, description: '两数之商' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const a = getPinValue(_node.id, 'a') || '0'
    const b = getPinValue(_node.id, 'b') || '1'
    return `(${a} / ${b})`
  }
}

/**
 * Compare 节点定义
 * 比较运算
 *
 * @description 比较两个值
 */
export const compareNodeDefinition: NodeDefinition = {
  id: 'math_compare',
  displayName: 'Compare',
  category: NodeCategory.Operators,
  nodeType: NodeType.Operator,
  description: '比较两个值',
  inputs: [
    { id: 'a', name: 'A', type: PinType.Data, dataType: DataType.Any, required: true, description: '第一个值' },
    { id: 'b', name: 'B', type: PinType.Data, dataType: DataType.Any, required: true, description: '第二个值' }
  ],
  outputs: [
    { id: 'equal', name: 'Equal', type: PinType.Data, dataType: DataType.Boolean, description: '是否相等' },
    { id: 'notEqual', name: 'Not Equal', type: PinType.Data, dataType: DataType.Boolean, description: '是否不相等' },
    { id: 'greater', name: 'Greater', type: PinType.Data, dataType: DataType.Boolean, description: '是否大于' },
    { id: 'less', name: 'Less', type: PinType.Data, dataType: DataType.Boolean, description: '是否小于' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string, outputPinId?: string) => {
    const a = getPinValue(_node.id, 'a') || 'null'
    const b = getPinValue(_node.id, 'b') || 'null'
    switch (outputPinId) {
      case 'equal': return `(${a} === ${b})`
      case 'notEqual': return `(${a} !== ${b})`
      case 'greater': return `(${a} > ${b})`
      case 'less': return `(${a} < ${b})`
      default: return 'false'
    }
  }
}
