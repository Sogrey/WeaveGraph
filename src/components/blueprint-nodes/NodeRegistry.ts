/**
 * 节点注册表
 * 管理所有已注册的蓝图节点定义
 *
 * @fileoverview
 * NodeRegistry 是一个单例,负责:
 * - 注册节点定义
 * - 获取节点定义
 * - 列出所有可用节点
 * - 按分类筛选节点
 */

import type { NodeDefinition } from './types/node-definition'
import { getNodeTypeColor } from '@/config/blueprint'

/**
 * 节点注册表类
 */
export class NodeRegistry {
  private static instance: NodeRegistry

  /** 节点定义映射表: id -> NodeDefinition */
  private nodes: Map<string, NodeDefinition> = new Map()

  /** 分类索引: category -> NodeDefinition[] */
  private categoryIndex: Map<string, NodeDefinition[]> = new Map()

  private constructor() {
    // 私有构造函数,确保单例
  }

  /**
   * 获取 NodeRegistry 单例实例
   */
  static getInstance(): NodeRegistry {
    if (!NodeRegistry.instance) {
      NodeRegistry.instance = new NodeRegistry()
    }
    return NodeRegistry.instance
  }

  /**
   * 注册节点定义
   *
   * @param definition 节点定义
   * @throws 如果节点ID已存在
   */
  registerNode(definition: NodeDefinition): void {
    // 检查是否已存在
    if (this.nodes.has(definition.id)) {
      throw new Error(`节点 "${definition.id}" 已存在`)
    }

    // 确保颜色已设置(未指定则根据nodeType自动匹配)
    if (!definition.color) {
      definition.color = getNodeTypeColor(definition.nodeType)
    }

    // 存储节点定义
    this.nodes.set(definition.id, definition)

    // 更新分类索引
    this.updateCategoryIndex(definition)

    console.log(`[NodeRegistry] 已注册节点: ${definition.id} (${definition.displayName})`)
  }

  /**
   * 批量注册节点
   *
   * @param definitions 节点定义数组
   */
  registerNodes(definitions: NodeDefinition[]): void {
    for (const definition of definitions) {
      this.registerNode(definition)
    }
  }

  /**
   * 更新分类索引
   */
  private updateCategoryIndex(definition: NodeDefinition): void {
    const category = definition.category

    if (!this.categoryIndex.has(category)) {
      this.categoryIndex.set(category, [])
    }

    this.categoryIndex.get(category)!.push(definition)
  }

  /**
   * 获取节点定义
   *
   * @param id 节点ID
   * @returns 节点定义,如果不存在则返回 undefined
   */
  getNode(id: string): NodeDefinition | undefined {
    return this.nodes.get(id)
  }

  /**
   * 检查节点是否存在
   *
   * @param id 节点ID
   * @returns 是否存在
   */
  hasNode(id: string): boolean {
    return this.nodes.has(id)
  }

  /**
   * 获取所有节点定义
   *
   * @returns 所有节点定义数组
   */
  getAllNodes(): NodeDefinition[] {
    return Array.from(this.nodes.values())
  }

  /**
   * 按分类获取节点
   *
   * @param category 分类名称
   * @returns 该分类下的所有节点
   */
  getNodesByCategory(category: string): NodeDefinition[] {
    return this.categoryIndex.get(category) || []
  }

  /**
   * 获取所有分类
   *
   * @returns 分类名称数组
   */
  getCategories(): string[] {
    return Array.from(this.categoryIndex.keys())
  }

  /**
   * 搜索节点
   *
   * @param query 搜索关键词(匹配 displayName, id, 或 tags)
   * @returns 匹配的节点数组
   */
  searchNodes(query: string): NodeDefinition[] {
    const lowerQuery = query.toLowerCase()

    return this.getAllNodes().filter((node) => {
      // 搜索名称
      if (node.displayName.toLowerCase().includes(lowerQuery)) {
        return true
      }

      // 搜索ID
      if (node.id.toLowerCase().includes(lowerQuery)) {
        return true
      }

      // 搜索标签
      if (node.tags && node.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))) {
        return true
      }

      // 搜索描述
      if (node.description && node.description.toLowerCase().includes(lowerQuery)) {
        return true
      }

      return false
    })
  }

  /**
   * 注销节点
   *
   * @param id 节点ID
   * @returns 是否成功注销
   */
  unregisterNode(id: string): boolean {
    const node = this.nodes.get(id)

    if (!node) {
      return false
    }

    // 从分类索引中移除
    const categoryNodes = this.categoryIndex.get(node.category)
    if (categoryNodes) {
      const index = categoryNodes.findIndex((n) => n.id === id)
      if (index !== -1) {
        categoryNodes.splice(index, 1)
      }

      // 如果分类为空,则移除该分类
      if (categoryNodes.length === 0) {
        this.categoryIndex.delete(node.category)
      }
    }

    // 从节点映射中移除
    const result = this.nodes.delete(id)

    if (result) {
      console.log(`[NodeRegistry] 已注销节点: ${id}`)
    }

    return result
  }

  /**
   * 清空所有节点
   */
  clear(): void {
    this.nodes.clear()
    this.categoryIndex.clear()
    console.log('[NodeRegistry] 已清空所有节点')
  }

  /**
   * 获取节点数量
   *
   * @returns 节点总数
   */
  get size(): number {
    return this.nodes.size
  }
}

/**
 * 导出单例实例
 * 使用方法: import { NodeRegistry } from '@/components/blueprint-nodes'
 */
export const nodeRegistry = NodeRegistry.getInstance()
