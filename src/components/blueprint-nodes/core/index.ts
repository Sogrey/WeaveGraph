/**
 * 核心节点入口
 * 导入所有节点模块并注册到 NodeRegistry
 */

import { nodeRegistry } from '../NodeRegistry'
import type { NodeDefinition } from '../types/node-definition'

// 导入各个节点模块中的节点定义并注册
import {
  beginNodeDefinition,
  tickNodeDefinition
} from './events'

import {
  sequenceNodeDefinition,
  forLoopNodeDefinition,
  branchNodeDefinition,
  ifNodeDefinition
} from './flow'

import {
  addNodeDefinition,
  subtractNodeDefinition,
  multiplyNodeDefinition,
  divideNodeDefinition,
  compareNodeDefinition
} from './operators'

import {
  getVariableNodeDefinition,
  setVariableNodeDefinition,
  createVariableNodeDefinition
} from './variables'

import {
  printNodeDefinition,
  returnNodeDefinition
} from './output'

import {
  stringNodeDefinition,
  numberNodeDefinition,
  booleanNodeDefinition,
  arrayNodeDefinition
} from './data'

import {
  numberToStringNodeDefinition,
  stringToNumberNodeDefinition,
  booleanToStringNodeDefinition,
  stringToBooleanNodeDefinition,
  numberToBooleanNodeDefinition,
  booleanToNumberNodeDefinition
} from './conversion'

/**
 * 注册所有核心节点
 */
export function registerCoreNodes(): void {
  console.log('[CoreNodes] 开始注册核心节点...')

  const definitions: NodeDefinition[] = [
    // 事件节点
    beginNodeDefinition,
    tickNodeDefinition,
    // 流程控制节点
    sequenceNodeDefinition,
    forLoopNodeDefinition,
    branchNodeDefinition,
    ifNodeDefinition,
    // 运算符节点
    addNodeDefinition,
    subtractNodeDefinition,
    multiplyNodeDefinition,
    divideNodeDefinition,
    compareNodeDefinition,
    // 变量节点
    getVariableNodeDefinition,
    setVariableNodeDefinition,
    createVariableNodeDefinition,
    // 输出节点
    printNodeDefinition,
    returnNodeDefinition,
    // 数据节点
    stringNodeDefinition,
    numberNodeDefinition,
    booleanNodeDefinition,
    arrayNodeDefinition,
    // 类型转换节点
    numberToStringNodeDefinition,
    stringToNumberNodeDefinition,
    booleanToStringNodeDefinition,
    stringToBooleanNodeDefinition,
    numberToBooleanNodeDefinition,
    booleanToNumberNodeDefinition
  ]

  let successCount = 0
  let failCount = 0

  for (const definition of definitions) {
    try {
      nodeRegistry.registerNode(definition)
      successCount++
      console.log(`  ✓ 注册节点: ${definition.id}`)
    } catch (error) {
      console.error(`  ✗ 注册节点 ${definition.id} 失败:`, error)
      failCount++
    }
  }

  console.log(`[CoreNodes] 注册完成: 成功 ${successCount} 个, 失败 ${failCount} 个, 共 ${definitions.length} 个核心节点`)
}

