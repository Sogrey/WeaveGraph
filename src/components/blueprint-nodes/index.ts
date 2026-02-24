/**
 * 蓝图节点模块主入口
 * 自动加载并注册所有可用节点
 *
 * @fileoverview
 * 这个文件是蓝图节点系统的入口点,负责:
 * 1. 导出所有公共API
 * 2. 初始化节点注册表
 * 3. 加载并注册所有核心节点
 * 4. 提供便捷的访问接口
 */

// 导出类型定义
export type {
  PinType,
  DataType,
  PinDefinition,
  NodeDefinition,
  CodeGenContext,
  GeneratedCode,
  ValidationResult,
  CodeGenerator,
  Validator,
  NodeSize,
  BlueprintNodeOptions,
  BlueprintClassOptions
} from './types/node-definition'

export { NodeType, NodeCategory } from './types/node-definition'

// 导出装饰器
export { BlueprintNode, getBlueprintNodeMetadata, isBlueprintNode } from './decorators/BlueprintNode'
export {
  BlueprintClass,
  getBlueprintClassMetadata,
  isBlueprintClass,
  type BlueprintClassOptions as ClassDecoratorOptions
} from './decorators/BlueprintClass'

// 导出 NodeRegistry
export { NodeRegistry, nodeRegistry } from './NodeRegistry'

// 导出核心节点注册函数
export { registerCoreNodes } from './core'

/**
 * 初始化所有蓝图节点
 * 这个函数应该在应用启动时调用
 */
export async function initializeBlueprintNodes(): Promise<void> {
  console.log('[BlueprintNodes] 开始初始化蓝图节点系统...')

  try {
    // 动态导入核心节点模块
    const { registerCoreNodes } = await import('./core')
    registerCoreNodes()

    console.log('[BlueprintNodes] 蓝图节点系统初始化完成')
  } catch (error) {
    console.error('[BlueprintNodes] 初始化失败:', error)
    throw error
  }
}

/**
 * 自动初始化 (可选)
 * 如果不需要手动控制初始化时机,可以取消下面这行的注释
 */
// initializeBlueprintNodes()
