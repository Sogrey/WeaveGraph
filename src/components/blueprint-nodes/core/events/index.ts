/**
 * 事件节点定义
 * 包含 Begin 和 Tick 两个事件节点
 *
 * @category Events
 */

import type { NodeDefinition } from '../../types/node-definition'
import { PinType, DataType, NodeType, NodeCategory } from '../../types/node-definition'

/**
 * Begin 节点定义
 * 蓝图的执行入口
 *
 * @description 蓝图的执行入口,程序启动时自动触发
 */
export const beginNodeDefinition: NodeDefinition = {
  id: 'event_begin',
  displayName: 'Begin',
  category: NodeCategory.Events,
  nodeType: NodeType.Event,
  description: '蓝图的执行入口,程序启动时自动触发',
  inputs: [],
  outputs: [
    {
      id: 'exec',
      name: 'Exec',
      type: PinType.Execution,
      dataType: DataType.Exec,
      description: '执行流输出'
    }
  ],
  codeGenerator: () => ({ code: '' })
}

/**
 * Tick 节点定义
 * 每帧触发的事件
 *
 * @description 每帧都会触发的执行事件,用于实现持续运行的逻辑
 */
export const tickNodeDefinition: NodeDefinition = {
  id: 'event_tick',
  displayName: 'Tick',
  category: NodeCategory.Events,
  nodeType: NodeType.Event,
  description: '每帧都会触发的执行事件,用于实现持续运行的逻辑',
  inputs: [],
  outputs: [
    {
      id: 'exec',
      name: 'Exec',
      type: PinType.Execution,
      dataType: DataType.Exec,
      description: '执行流输出'
    },
    {
      id: 'deltaTime',
      name: 'Delta Time',
      type: PinType.Data,
      dataType: DataType.Number,
      description: '距离上一帧的时间(秒)'
    }
  ],
  codeGenerator: () => ({ code: '' })
}
