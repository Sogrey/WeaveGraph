# 蓝图节点模块化重构计划

## 目标

将 `blueprint.ts` 中硬编码的节点定义、Pin 配置和代码生成器拆分到独立的模块化文件，通过装饰器系统实现自动注册和加载。

---

## 当前问题

### 1. 代码集中度太高
- 所有节点定义、Pin 配置、代码生成器都在 `blueprint.ts` 中
- 文件已经超过 1500 行，难以维护
- 添加新节点需要修改多处代码

### 2. 缺少类型安全
- 节点定义使用 `any` 类型
- Pin 配置没有严格类型检查
- 代码生成器返回值类型不明确

### 3. 缺少装饰器支持
- 当前使用硬编码的映射表
- 无法利用文档中的装饰器系统
- 元数据分散在多个地方

### 4. 扩展性差
- 添加新节点需要修改核心代码
- 无法通过添加文件自动注册
- 代码生成逻辑耦合在 store 中

---

## 重构方案

### 方案架构

```
src/components/blueprint-nodes/
├── index.ts                    # 统一导出和自动注册
├── core/                       # 核心节点（系统内置）
│   ├── events/
│   │   ├── begin.ts            # @BlueprintNode(event_begin)
│   │   └── tick.ts             # @BlueprintNode(event_tick)
│   ├── flow/
│   │   ├── sequence.ts         # @BlueprintNode(flow_sequence)
│   │   ├── for-loop.ts         # @BlueprintNode(flow_for_loop)
│   │   ├── branch.ts           # @BlueprintNode(flow_branch)
│   │   └── if.ts               # @BlueprintNode(flow_if)
│   ├── variables/
│   │   ├── get.ts              # @BlueprintNode(var_get)
│   │   ├── set.ts              # @BlueprintNode(var_set)
│   │   └── create.ts           # @BlueprintNode(var_create)
│   ├── operators/
│   │   ├── math/
│   │   │   ├── add.ts           # @BlueprintNode(math_add)
│   │   │   ├── subtract.ts      # @BlueprintNode(math_subtract)
│   │   │   ├── multiply.ts      # @BlueprintNode(math_multiply)
│   │   │   └── divide.ts        # @BlueprintNode(math_divide)
│   │   └── logic/
│   │       └── compare.ts      # @BlueprintNode(math_compare)
│   ├── conversion/
│   │   ├── number-to-string.ts  # @BlueprintNode(convert_number_to_string)
│   │   ├── string-to-number.ts  # @BlueprintNode(convert_string_to_number)
│   │   ├── boolean-to-string.ts # @BlueprintNode(convert_boolean_to_string)
│   │   ├── string-to-boolean.ts # @BlueprintNode(convert_string_to_boolean)
│   │   ├── number-to-boolean.ts # @BlueprintNode(convert_number_to_boolean)
│   │   └── boolean-to-number.ts # @BlueprintNode(convert_boolean_to_number)
│   ├── data/
│   │   ├── string.ts           # @BlueprintNode(data_string)
│   │   ├── number.ts           # @BlueprintNode(data_number)
│   │   ├── boolean.ts          # @BlueprintNode(data_boolean)
│   │   └── array.ts            # @BlueprintNode(data_array)
│   └── output/
│       ├── print.ts            # @BlueprintNode(print)
│       └── return.ts           # @BlueprintNode(return)
├── decorators/                  # 装饰器实现
│   ├── BlueprintNode.ts        # @BlueprintNode 装饰器
│   └── BlueprintClass.ts       # @BlueprintClass 装饰器
└── types/
    ├── node-definition.ts      # 节点定义类型
    ├── pin-definition.ts       # Pin 定义类型
    └── code-generator.ts       # 代码生成器类型
```

---

## 实施步骤

### 阶段 1：基础架构搭建

#### 1.1 创建类型定义
- 创建 `types/node-definition.ts` - 节点定义接口
- 创建 `types/pin-definition.ts` - Pin 定义接口
- 创建 `types/code-generator.ts` - 代码生成器接口

#### 1.2 实现装饰器系统
- 创建 `decorators/BlueprintNode.ts` - 函数装饰器
- 创建 `decorators/BlueprintClass.ts` - 类装饰器
- 支持从装饰器元数据生成 `NodeDefinition`

#### 1.3 创建注册系统
- 创建 `NodeRegistry` 类管理节点注册
- 实现 `registerNode(nodeDef)` 方法
- 实现 `getNode(id)` 和 `getAllNodes()` 方法
- 支持自动扫描和注册

### 阶段 2：节点迁移

#### 2.1 迁移事件节点
- `core/events/begin.ts`
- `core/events/tick.ts`

#### 2.2 迁移流程控制节点
- `core/flow/sequence.ts`
- `core/flow/for-loop.ts`
- `core/flow/branch.ts`
- `core/flow/if.ts`

#### 2.3 迁移运算节点
- `core/operators/math/*.ts`
- `core/operators/logic/*.ts`
- `core/operators/conversion/*.ts`

#### 2.4 迁移数据节点
- `core/data/*.ts`

#### 2.5 迁移变量和输出节点
- `core/variables/*.ts`
- `core/output/*.ts`

### 阶段 3：集成到 blueprint store

#### 3.1 修改 blueprint.ts
- 移除硬编码的节点定义
- 移除 Pin 配置映射表
- 移除代码生成器映射表
- 改用 `NodeRegistry` 加载节点

#### 3.2 更新左面板
- 从 `NodeRegistry` 读取节点列表
- 支持多级分类显示
- 自动更新节点搜索

#### 3.3 更新编译器
- 从节点定义中读取 `codeGenerator`
- 移除硬编码的生成函数
- 支持自定义代码生成

### 阶段 4：验证和优化

#### 4.1 功能测试
- 验证所有节点正常显示
- 验证节点连接正确
- 验证代码生成正确

#### 4.2 性能优化
- 实现节点懒加载
- 优化代码生成性能
- 减少重复计算

#### 4.3 文档更新
- 更新节点开发指南
- 添加装饰器使用示例
- 更新 API 文档

---

## 节点模板示例

### 示例 1：简单数学节点

```typescript
// src/components/blueprint-nodes/core/operators/math/add.ts

import { BlueprintNode, type PinType, type DataType } from '../../decorators/BlueprintNode'

/**
 * 计算两个数字的和
 *
 * @param a - 第一个加数
 * @param b - 第二个加数
 * @returns 两数之和
 */
@BlueprintNode({
  category: 'math/arithmetic',
  displayName: 'Add (+)',
  description: '计算两个数字的和',
  icon: 'plus',
  color: '#9c27b0',
  tags: ['math', 'arithmetic', 'addition']
})
export function add(a: number, b: number): number {
  return a + b
}
```

### 示例 2：流程控制节点

```typescript
// src/components/blueprint-nodes/core/flow/branch.ts

import { BlueprintNode, type PinType } from '../../decorators/BlueprintNode'

/**
 * 条件分支节点
 * 根据条件执行不同的分支
 */
@BlueprintNode({
  category: 'flow/condition',
  displayName: 'Branch',
  description: '根据条件执行不同的分支',
  icon: 'git-branch',
  color: '#f59e0b'
})
export function branch(condition: boolean): { exec: () => void } {
  // 装饰器会自动处理 codeGenerator
  return {
    true: () => {},  // 真分支
    false: () => {} // 假分支
  } as any
}
```

### 示例 3：事件节点

```typescript
// src/components/blueprint-nodes/core/events/begin.ts

import { BlueprintNode, type PinType } from '../../decorators/BlueprintNode'

/**
 * 蓝图执行起点
 * 这是蓝图的入口点，所有执行从这里开始
 */
@BlueprintNode({
  category: 'events',
  displayName: 'Begin',
  description: '蓝图执行起点',
  icon: 'play',
  color: '#10b981'
})
export function begin(): { exec: () => void } {
  return {
    exec: () => {}
  } as any
}
```

---

## 装饰器实现

### BlueprintNode 装饰器

```typescript
// src/components/blueprint-nodes/decorators/BlueprintNode.ts

import 'reflect-metadata'

export interface BlueprintNodeOptions {
  category?: string
  displayName?: string
  description?: string
  icon?: string // 可选,未指定则使用节点类型默认图标
  color?: string // 可选,未指定则根据节点类型自动匹配颜色
  tags?: string[]
  codeGenerator?: CodeGenerator
  inputs?: PinConfig[]
  outputs?: PinConfig[]
}

export interface CodeGenerator {
  (context: CodeGenContext): GeneratedCode
}

export interface GeneratedCode {
  code: string
  variableName?: string
  imports?: Map<string, string>
}

export function BlueprintNode(options: BlueprintNodeOptions) {
  return function (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor
  ) {
    // 1. 提取函数签名获取输入输出
    const paramTypes = Reflect.getMetadata('design:paramtypes', target, propertyKey)
    
    // 2. 生成 Pin 配置
    const inputs = options.inputs || paramTypes?.map((type: any, index: number) => ({
      id: `input_${index}`,
      name: `Input ${index + 1}`,
      type: PinType.Data,
      dataType: type.name.toLowerCase()
    })) || []
    
    const outputs = options.outputs || []
    
    // 3. 创建节点定义
    const nodeDefinition: NodeDefinition = {
      id: `@blueprint/${propertyKey as string}`,
      displayName: options.displayName || (propertyKey as string),
      category: options.category || 'custom',
      description: options.description || '',
      icon: options.icon,
      color: options.color,
      tags: options.tags,
      inputs,
      outputs,
      codeGenerator: options.codeGenerator || defaultCodeGenerator,
      sourceFile: (propertyKey as string)
    }
    
    // 4. 注册节点到全局注册表
    if (typeof window !== 'undefined') {
      window.__BLUEPRINT_NODE_REGISTRY__ = window.__BLUEPRINT_NODE_REGISTRY__ || {}
      window.__BLUEPRINT_NODE_REGISTRY__[(propertyKey as string)] = nodeDefinition
    }
    
    return descriptor
  }
}
```

---

## 自动注册系统

### index.ts 统一导出

```typescript
// src/components/blueprint-nodes/index.ts

// 导出所有核心节点
export * from './core/events/begin'
export * from './core/events/tick'
export * from './core/flow/sequence'
export * from './core/flow/for-loop'
export * from './core/flow/branch'
export * from './core/flow/if'
export * from './core/operators/math/add'
export * from './core/operators/math/subtract'
export * from './core/operators/math/multiply'
export * from './core/operators/math/divide'
export * from './core/operators/logic/compare'
export * from './core/operators/conversion/number-to-string'
export * from './core/operators/conversion/string-to-number'
export * from './core/operators/conversion/boolean-to-string'
export * from './core/operators/conversion/string-to-boolean'
export * from './core/operators/conversion/number-to-boolean'
export * from './core/operators/conversion/boolean-to-number'
export * from './core/variables/get'
export * from './core/variables/set'
export * from './core/variables/create'
export * from './core/data/string'
export * from './core/data/number'
export * from './core/data/boolean'
export * from './core/data/array'
export * from './core/output/print'
export * from './core/output/return'

// 导出装饰器
export { BlueprintNode, BlueprintClass } from './decorators/BlueprintNode'
export { BlueprintNodeOptions } from './decorators/BlueprintNode'

// 导出类型
export * from './types/node-definition'
export * from './types/pin-definition'
export * from './types/code-generator'

// 自动注册所有节点
import { NodeRegistry } from './registry/NodeRegistry'

export async function registerAllNodes() {
  await NodeRegistry.loadFromModule()
}
```

### blueprint store 集成

```typescript
// src/stores/blueprint.ts

import { registerAllNodes } from '@/components/blueprint-nodes'

// 初始化时自动注册所有节点
export const useBlueprintStore = defineStore('blueprint', () => {
  // 初始化时自动注册节点
  onMounted(async () => {
    await registerAllNodes()
    console.log('Registered nodes:', Object.keys(NodeRegistry.getAllNodes()))
  })
  
  // 从 NodeRegistry 获取节点
  function getAllNodes() {
    return NodeRegistry.getAllNodes()
  }
  
  function getNodeById(id: string) {
    return NodeRegistry.getNode(id)
  }
  
  // 移除硬编码的节点定义
  // 只保留编译逻辑和状态管理
})
```

---

## 迁移检查清单

### 节点列表

- [ ] 事件节点 (2个)
  - [ ] event_begin
  - [ ] event_tick

- [ ] 流程控制节点 (4个)
  - [ ] flow_sequence
  - [ ] flow_for_loop
  - [ ] flow_branch
  - [ ] flow_if

- [ ] 数学运算节点 (5个)
  - [ ] math_add
  - [ ] math_subtract
  - [ ] math_multiply
  - [ ] math_divide
  - [ ] math_compare

- [ ] 变量节点 (3个)
  - [ ] var_get
  - [ ] var_set
  - [ ] var_create

- [ ] 输出节点 (2个)
  - [ ] print
  - [ ] return

- [ ] 数据节点 (4个)
  - [ ] data_string
  - [ ] data_number
  - [ ] data_boolean
  - [ ] data_array

- [ ] 类型转换节点 (6个)
  - [ ] convert_number_to_string
  - [ ] convert_string_to_number
  - [ ] convert_boolean_to_string
  - [ ] convert_string_to_boolean
  - [ ] convert_number_to_boolean
  - [ ] convert_boolean_to_number

### 系统功能

- [ ] 装饰器系统
  - [ ] BlueprintNode 装饰器
  - [ ] BlueprintClass 装饰器
  - [ ] 元数据提取
  - [ ] 类型推断

- [ ] 注册系统
  - [ ] NodeRegistry 类
  - [ ] registerNode 方法
  - [ ] getNode 方法
  - [ ] getAllNodes 方法
  - [ ] 自动加载功能

- [ ] 类型系统
  - [ ] NodeDefinition 接口
  - [ ] PinDefinition 接口
  - [ ] DataType 枚举
  - [ ] PinType 枚举

---

## 优势

### 1. 模块化
- 每个节点独立文件
- 易于维护和测试
- 清晰的代码组织

### 2. 类型安全
- 完整的 TypeScript 类型定义
- 编译时类型检查
- 减少运行时错误

### 3. 可扩展
- 添加新节点只需创建文件
- 自动注册机制
- 无需修改核心代码

### 4. 装饰器驱动
- 元数据与代码分离
- 声明式配置
- 易于理解和维护

### 5. 代码生成灵活
- 支持自定义代码生成器
- 节点可定义自己的编译逻辑
- 支持多目标平台

---

## 风险和缓解

### 风险 1：大规模重构
**缓解**：分阶段实施，保持向后兼容

### 风险 2：装饰器元数据不稳定
**缓解**：使用稳定的 reflect-metadata 库

### 风险 3：性能下降
**缓解**：实现缓存和懒加载

### 风险 4：迁移遗漏
**缓解**：完善的检查清单和测试

---

## 时间估算

| 阶段 | 预计工时 | 说明 |
|--------|----------|------|
| 阶段 1：基础架构 | 2-3 天 | 类型定义、装饰器、注册系统 |
| 阶段 2：节点迁移 | 3-4 天 | 迁移所有 26 个节点 |
| 阶段 3：集成 | 1-2 天 | 修改 store，更新 UI |
| 阶段 4：验证优化 | 1-2 天 | 测试、优化、文档 |
| **总计** | **7-11 天** | |

---

## 下一步行动

1. **确认方案** - 与团队讨论确认重构方案
2. **创建分支** - 创建 feature/refactor-nodes 分支
3. **实施阶段 1** - 搭建基础架构
4. **实施阶段 2** - 迁移节点
5. **实施阶段 3** - 集成系统
6. **测试验证** - 验证功能正确性
7. **合并主分支** - 合并到 main 分支
8. **更新文档** - 更新开发指南

---

**状态**: 待确认
**优先级**: 高
**复杂度**: 高
