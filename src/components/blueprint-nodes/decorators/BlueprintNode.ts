/**
 * BlueprintNode 装饰器
 * 用于标记函数为蓝图节点
 *
 * @fileoverview
 * 装饰器将节点配置存储在函数的元数据中
 * 这些元数据稍后被 NodeRegistry 用于注册节点
 */

import type { BlueprintNodeOptions, PinDefinition } from '../types/node-definition'

/**
 * 蓝图节点元数据键
 */
const BLUEPRINT_NODE_METADATA_KEY = Symbol('blueprint:node')

/**
 * 全局节点定义收集器
 * 用于收集所有使用 @BlueprintNode 装饰器的函数
 */
export const NODE_DEFINITIONS = new Map<string, any>()

/**
 * 蓝图节点装饰器
 *
 * @example
 * ```typescript
 * @BlueprintNode({
 *   category: 'math/arithmetic',
 *   displayName: 'Add (+)'
 * })
 * export function add(a: number, b: number): number {
 *   return a + b
 * }
 * ```
 */
export function BlueprintNode(options: BlueprintNodeOptions = {}) {
  return function <T extends (...args: any[]) => any>(
    target: T,
    context: ClassMethodDecoratorContext | ClassFieldDecoratorContext | Function
  ) {
    // 函数装饰器 (ES2022 decorator syntax)
    if (typeof target === 'function') {
      const functionName = target.name

      // 构建完整的节点元数据
      const nodeMetadata: BlueprintNodeMetadata = {
        ...options,
        functionName,
        description: options.description || '',
        target
      }

      // 将元数据存储到函数上
      ;(target as any)[BLUEPRINT_NODE_METADATA_KEY] = nodeMetadata

      // 如果提供了 id,注册到全局收集器
      if (options.id) {
        NODE_DEFINITIONS.set(options.id, {
          ...nodeMetadata,
          inputs: (options as any).inputs || [],
          outputs: (options as any).outputs || []
        })
      }

      return target
    }

    // 如果是方法装饰器
    if ('kind' in context && context.kind === 'method') {
      // 提取函数名作为默认显示名称
      const functionName = (target as any).name || (context as any).name

      // 构建完整的节点元数据
      const nodeMetadata: BlueprintNodeMetadata = {
        ...options,
        functionName,
        description: options.description || '',
        target,
        propertyKey: (context as any).name
      }

      // 将元数据存储到函数上
      ;(target as any)[BLUEPRINT_NODE_METADATA_KEY] = nodeMetadata

      // 如果提供了 id,注册到全局收集器
      if (options.id) {
        NODE_DEFINITIONS.set(options.id, {
          ...nodeMetadata,
          inputs: (options as any).inputs || [],
          outputs: (options as any).outputs || []
        })
      }

      return target
    }

    return target
  }
}

/**
 * 蓝图节点元数据接口
 */
export interface BlueprintNodeMetadata extends BlueprintNodeOptions {
  /** 函数名 */
  functionName: string

  /** 属性名(类方法) */
  propertyKey?: string

  /** 目标对象 */
  target: any

  /** 提取的描述信息 */
  description?: string

  /** 输入端点定义 */
  inputs?: PinDefinition[]

  /** 输出端点定义 */
  outputs?: PinDefinition[]
}

/**
 * 获取函数上的装饰器元数据
 */
export function getBlueprintNodeMetadata(target: any): BlueprintNodeMetadata | undefined {
  if (target && typeof target === 'function') {
    return (target as any)[BLUEPRINT_NODE_METADATA_KEY]
  }
  return undefined
}

/**
 * 检查目标是否是蓝图节点
 */
export function isBlueprintNode(target: any): boolean {
  return !!getBlueprintNodeMetadata(target)
}
