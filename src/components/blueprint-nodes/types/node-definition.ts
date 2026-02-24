/**
 * 节点定义类型
 * 定义了蓝图节点的完整配置结构
 */

/**
 * Pin 端点类型
 */
export enum PinType {
  /** 执行流端点 */
  Execution = 'execution',
  /** 数据端点 */
  Data = 'data'
}

/**
 * 数据类型
 */
export enum DataType {
  /** 布尔值 */
  Boolean = 'boolean',
  /** 数字 */
  Number = 'number',
  /** 字符串 */
  String = 'string',
  /** 数组 */
  Array = 'array',
  /** 对象 */
  Object = 'object',
  /** 任意类型 */
  Any = 'any',
  /** 空值 */
  Void = 'void',
  /** 执行流 */
  Exec = 'exec',
  /** 函数 */
  Function = 'function'
}

/**
 * Pin 端点定义
 */
export interface PinDefinition {
  /** 端点唯一标识 */
  id: string

  /** 端点显示名称 */
  name: string

  /** 端点类型 */
  type: PinType

  /** 数据类型 */
  dataType?: DataType

  /** 是否必需 */
  required?: boolean

  /** 默认值 */
  defaultValue?: any

  /** 端点描述 */
  description?: string
}

/**
 * 节点类型
 */
export enum NodeType {
  /** 事件节点 */
  Event = 'event',

  /** 流程控制节点 */
  Flow = 'flow',

  /** 运算符节点 */
  Operator = 'operator',

  /** 变量节点 */
  Variable = 'variable',

  /** 常用节点 */
  Common = 'common',

  /** 数据节点 */
  Data = 'data',

  /** 默认节点 */
  Default = 'default'
}

/**
 * 节点分类
 */
export enum NodeCategory {
  /** 事件 */
  Events = 'events',

  /** 流程控制 */
  Flow = 'flow',

  /** 变量 */
  Variables = 'variables',

  /** 运算符 */
  Operators = 'operators',

  /** 常量 */
  Constants = 'constants',

  /** 工具 */
  Utilities = 'utilities',

  /** 转换 */
  Conversion = 'conversion',

  /** 数据 */
  Data = 'data',

  /** 输出 */
  Output = 'output'
}

/**
 * 代码生成上下文
 */
export interface CodeGenContext {
  /** 当前节点实例 */
  node: any

  /** 输入端点值映射 */
  inputs: Record<string, any>

  /** 输出端点值映射 */
  outputs: Record<string, any>

  /** 临时变量计数器 */
  tempVarCounter: number

  /** 是否已经访问过的节点(用于检测循环) */
  visited: Set<string>

  /** 导入语句映射 */
  imports: Map<string, string>
}

/**
 * 生成的代码
 */
export interface GeneratedCode {
  /** 生成的代码字符串 */
  code: string

  /** 临时变量名 */
  variableName?: string

  /** 需要导入的模块 */
  imports?: Map<string, string>

  /** 是否为异步代码 */
  async?: boolean
}

/**
 * 验证结果
 */
export interface ValidationResult {
  /** 是否有效 */
  isValid: boolean

  /** 错误消息列表 */
  errors?: string[]
}

/**
 * 代码生成器函数类型
 */
export type CodeGenerator = (context: CodeGenContext) => GeneratedCode

/**
 * 验证器函数类型
 */
export type Validator = (node: any) => ValidationResult

/**
 * 节点尺寸
 */
export interface NodeSize {
  /** 宽度 */
  width: number

  /** 高度 */
  height: number
}

/**
 * 节点定义接口
 * 完整的蓝图节点配置
 */
export interface NodeDefinition {
  /** 节点唯一标识 (格式: namespace/nodename 或直接用 type) */
  id: string

  /** 节点显示名称 */
  displayName: string

  /** 节点分类 */
  category: NodeCategory

  /** 节点类型 */
  nodeType: NodeType

  /** 节点描述 */
  description?: string

  /** 输入端点定义 */
  inputs: PinDefinition[]

  /** 输出端点定义 */
  outputs: PinDefinition[]

  /** 节点类型颜色(可选,未指定则根据nodeType自动匹配) */
  color?: string

  /** 节点图标(可选,未指定则使用默认图标) */
  icon?: string

  /** 节点标签(用于搜索和过滤) */
  tags?: string[]

  /** 是否在节点库中隐藏 */
  hidden?: boolean

  /** 是否为异步函数 */
  async?: boolean

  /** 代码生成器函数 */
  codeGenerator: CodeGenerator

  /** 值生成器函数(可选,用于生成数据节点的表达式) */
  valueGenerator?: (node: any, getPinValue: (nodeId: string, pinId: string) => string, outputPinId?: string) => string

  /** 节点验证函数(可选) */
  validator?: Validator

  /** 节点默认尺寸(可选) */
  defaultSize?: NodeSize

  /** 是否可折叠 */
  collapsible?: boolean

  /** 是否允许多个实例 */
  allowMultiple?: boolean

  /** 版本号 */
  version?: string

  /** 作者信息 */
  author?: string

  /** 节点示例(覆盖 @example) */
  example?: string
}

/**
 * 节点实例
 * 运行时的节点数据
 */
export interface NodeInstance {
  /** 节点唯一ID */
  id: string

  /** 节点类型ID */
  type: string

  /** 节点位置 */
  position: { x: number; y: number }

  /** 节点数据 */
  data: {
    name: string
    description?: string
    nodeType: string
    label: string
    inputs: PinDefinition[]
    outputs: PinDefinition
  }
}

/**
 * 蓝图节点装饰器配置选项
 * 用于 @BlueprintNode 装饰器
 */
export interface BlueprintNodeOptions {
  /** 节点分类（支持多级，如 'math/geometry/shapes'） */
  category?: string

  /** 自定义节点显示名称（默认从函数名推导） */
  displayName?: string

  /** 自定义节点描述（默认从 JSDoc 提取） */
  description?: string

  /** 自定义图标名称(可选,未指定则使用节点类型默认图标) */
  icon?: string

  /** 自定义节点颜色(可选,未指定则根据节点类型自动匹配颜色) */
  color?: string

  /** 标签（用于搜索和过滤） */
  tags?: string[]

  /** 是否在节点库中隐藏 */
  hidden?: boolean

  /** 自定义代码生成器 */
  codeGenerator?: CodeGenerator

  /** 自定义输入端点配置 */
  inputs?: PinDefinition[]

  /** 自定义输出端点配置 */
  outputs?: PinDefinition[]

  /** 节点ID (用于注册) */
  id?: string
}

/**
 * 蓝图类装饰器配置选项
 * 用于 @BlueprintClass 装饰器
 */
export interface BlueprintClassOptions {
  /** 类的节点类型 */
  nodeType?: NodeType

  /** 类的节点分类 */
  category?: NodeCategory

  /** 类的显示名称 */
  displayName?: string

  /** 类的描述 */
  description?: string

  /** 类的标签 */
  tags?: string[]
}
