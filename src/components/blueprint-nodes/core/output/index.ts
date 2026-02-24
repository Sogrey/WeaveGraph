/**
 * 输出节点定义
 * 包含 Print, Return 节点
 *
 * @category Output
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Print 节点定义
 * 打印输出
 *
 * @description 在控制台输出信息
 */
export const printNodeDefinition: NodeDefinition = {
  id: 'print',
  displayName: 'Print',
  category: NodeCategory.Output,
  nodeType: NodeType.Common,
  description: '在控制台输出信息',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'message', name: 'Message', type: PinType.Data, dataType: DataType.String, required: true, description: '要输出的消息' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出' }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * Return 节点定义
 * 返回值
 *
 * @description 从当前函数返回值
 */
export const returnNodeDefinition: NodeDefinition = {
  id: 'return',
  displayName: 'Return',
  category: NodeCategory.Output,
  nodeType: NodeType.Common,
  description: '从当前函数返回值',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'value', name: 'Value', type: PinType.Data, dataType: DataType.Any, required: false, description: '返回值' }
  ],
  outputs: [],
  codeGenerator: () => ({ code: '' })
}
