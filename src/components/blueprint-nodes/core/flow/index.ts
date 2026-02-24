/**
 * 流程控制节点定义
 * 包含 Sequence, For Loop, Branch, If 节点
 *
 * @category Flow
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Sequence 节点定义
 * 按顺序执行
 *
 * @description 按照连接顺序依次执行下一个节点
 */
export const sequenceNodeDefinition: NodeDefinition = {
  id: 'flow_sequence',
  displayName: 'Sequence',
  category: NodeCategory.Flow,
  nodeType: NodeType.Flow,
  description: '按照连接顺序依次执行下一个节点',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true, description: '执行流输入' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Then 1', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出1' },
    { id: 'exec_out_2', name: 'Then 2', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出2' },
    { id: 'exec_out_3', name: 'Then 3', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出3' }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * For Loop 节点定义
 * 循环执行
 *
 * @description 循环执行指定次数
 */
export const forLoopNodeDefinition: NodeDefinition = {
  id: 'flow_for_loop',
  displayName: 'For Loop',
  category: NodeCategory.Flow,
  nodeType: NodeType.Flow,
  description: '循环执行指定次数',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'count', name: 'Count', type: PinType.Data, dataType: DataType.Number, required: true, description: '循环次数' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Loop Body', type: PinType.Execution, dataType: DataType.Exec, description: '循环体' },
    { id: 'completed', name: 'Completed', type: PinType.Execution, dataType: DataType.Exec, description: '循环完成' },
    { id: 'index', name: 'Index', type: PinType.Data, dataType: DataType.Number, description: '当前索引' }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * Branch 节点定义
 * 条件分支
 *
 * @description 根据条件判断执行不同分支
 */
export const branchNodeDefinition: NodeDefinition = {
  id: 'flow_branch',
  displayName: 'Branch',
  category: NodeCategory.Flow,
  nodeType: NodeType.Flow,
  description: '根据条件判断执行不同分支',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'condition', name: 'Condition', type: PinType.Data, dataType: DataType.Boolean, required: true, description: '判断条件' }
  ],
  outputs: [
    { id: 'true', name: 'True', type: PinType.Execution, dataType: DataType.Exec, description: '条件为真时执行' },
    { id: 'false', name: 'False', type: PinType.Execution, dataType: DataType.Exec, description: '条件为假时执行' }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * If 节点定义
 * 简单条件判断
 *
 * @description 简单的条件判断
 */
export const ifNodeDefinition: NodeDefinition = {
  id: 'flow_if',
  displayName: 'If',
  category: NodeCategory.Flow,
  nodeType: NodeType.Flow,
  description: '简单的条件判断',
  inputs: [
    { id: 'exec', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, required: true },
    { id: 'condition', name: 'Condition', type: PinType.Data, dataType: DataType.Boolean, required: true, description: '判断条件' }
  ],
  outputs: [
    { id: 'exec_out', name: 'Exec', type: PinType.Execution, dataType: DataType.Exec, description: '执行流输出' }
  ],
  codeGenerator: () => ({ code: '' })
}
