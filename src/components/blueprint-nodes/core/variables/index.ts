/**
 * 变量节点定义
 * 包含 Get Variable, Set Variable, Create Variable 节点
 *
 * @category Variables
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Get Variable 节点定义
 * 获取变量值
 *
 * @description 获取变量的值
 */
export const getVariableNodeDefinition: NodeDefinition = {
  id: 'var_get',
  displayName: 'Get Variable',
  category: NodeCategory.Variables,
  nodeType: NodeType.Variable,
  description: '获取变量的值',
  inputs: [
    { id: 'varName', name: 'Variable Name', type: PinType.Data, dataType: DataType.String, required: true, description: '变量名' }
  ],
  outputs: [
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Any, description: '变量值' }
  ],
  codeGenerator: () => ({ code: '' }),
  valueGenerator: (_node: any, getPinValue: (nodeId: string, pinId: string) => string) => {
    const varName = getPinValue(_node.id, 'varName') || 'undefined'
    return `this.variables[${varName}]`
  }
}

/**
 * Set Variable 节点定义
 * 设置变量值
 *
 * @description 设置变量的值
 */
export const setVariableNodeDefinition: NodeDefinition = {
  id: 'var_set',
  displayName: 'Set Variable',
  category: NodeCategory.Variables,
  nodeType: NodeType.Variable,
  description: '设置变量的值',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'varName', name: 'Variable Name', type: PinType.Data, dataType: DataType.String, required: true, description: '变量名' },
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Any, required: true, description: '要设置的值' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出' }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * Create Variable 节点定义
 * 创建变量
 *
 * @description 创建一个新变量
 */
export const createVariableNodeDefinition: NodeDefinition = {
  id: 'var_create',
  displayName: 'Create Variable',
  category: NodeCategory.Variables,
  nodeType: NodeType.Variable,
  description: '创建一个新变量',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'varName', name: 'Variable Name', type: PinType.Data, dataType: DataType.String, required: true, description: '变量名' },
    { id: 'initialValue', name: 'Initial Value', type: PinType.Data, dataType: DataType.Any, required: false, description: '初始值' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出' }
  ],
  codeGenerator: () => ({ code: '' })
}
