/**
 * BlueprintClass 装饰器
 * 用于标记类为蓝图节点类
 *
 * @fileoverview
 * 类装饰器将类级别的元数据存储在构造函数上
 * 类中的方法可以使用 @BlueprintNode 装饰器标记
 */

import type { BlueprintNodeOptions } from '../types/node-definition'

/**
 * 蓝图类装饰器选项
 */
export interface BlueprintClassOptions extends Omit<BlueprintNodeOptions, 'async'> {
  /** 类描述 */
  description?: string
}

/**
 * 蓝图类元数据键
 */
const BLUEPRINT_CLASS_METADATA_KEY = Symbol('blueprint:class')

/**
 * 蓝图类装饰器
 *
 * @example
 * ```typescript
 * @BlueprintClass({
 *   category: 'utils/string',
 *   displayName: 'String Utils'
 * })
 * export class StringUtils {
 *   @BlueprintNode({
 *     category: 'utils/string/case',
 *     displayName: 'To Upper Case'
 *   })
 *   static toUpperCase(str: string): string {
 *     return str.toUpperCase()
 *   }
 * }
 * ```
 */
export function BlueprintClass(options: BlueprintClassOptions = {}) {
  return function <T extends { new (...args: any[]): {} }>(
    constructor: T,
    _context: ClassDecoratorContext
  ) {
    // 构建类级别的元数据
    const classMetadata: BlueprintClassMetadata = {
      ...options,
      constructor,
      className: constructor.name
    }

    // 存储类级别的元数据
    ;(constructor as any)[BLUEPRINT_CLASS_METADATA_KEY] = classMetadata

    // 返回原始构造函数(不修改类行为)
    return constructor
  }
}

/**
 * 蓝图类元数据接口
 */
export interface BlueprintClassMetadata extends BlueprintClassOptions {
  /** 构造函数 */
  constructor: any

  /** 类名 */
  className: string
}

/**
 * 获取类上的装饰器元数据
 */
export function getBlueprintClassMetadata(
  classConstructor: any
): BlueprintClassMetadata | undefined {
  if (classConstructor && typeof classConstructor === 'function') {
    return (classConstructor as any)[BLUEPRINT_CLASS_METADATA_KEY]
  }
  return undefined
}

/**
 * 检查目标是否是蓝图类
 */
export function isBlueprintClass(target: any): boolean {
  return !!getBlueprintClassMetadata(target)
}
