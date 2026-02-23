/**
 * 蓝图编辑器全局配置
 * 所有样式和颜色都可以在此文件中自由配置
 */

/**
 * 节点类型颜色配置
 * 用于节点标题栏背景色
 *
 * 使用说明：
 * 1. 具体节点类型的颜色优先级高于通用类型颜色
 * 2. 如果要为某个具体节点类型设置独特颜色，直接在该节点类型的键上设置
 * 3. 如果要统一修改某一类节点的颜色，修改对应的通用类型颜色
 * 4. 所有颜色使用十六进制格式（如 #ff0000）
 *
 * 示例：
 * - 将 "开始节点" 改为红色：修改 'event_begin': '#ff0000'
 * - 将所有 "流程控制" 节点改为蓝色：修改 flow: '#0000ff'
 */
export const NODE_TYPE_COLORS = {
  // ========== 通用类型颜色 ==========
  /** 事件节点通用颜色 */
  event: '#76b900',

  /** 流程控制节点通用颜色 */
  flow: '#0078d4',

  /** 运算符节点通用颜色 */
  operator: '#9e54e8',

  /** 变量节点通用颜色 */
  variable: '#f44336',

  /** 常用节点通用颜色 */
  common: '#ff6b6b',

  /** 数据节点通用颜色 */
  data: '#00bcd4',

  /** 默认节点颜色 */
  default: '#5c5c5c',

  // ========== 具体节点类型颜色（优先级更高） ==========
  /** 开始节点 */
  'event_begin': '#76b900',

  /** Tick 事件节点 */
  'event_tick': '#76b900',

  /** 分支节点 */
  'flow_branch': '#0078d4',

  /** For Loop 循环节点 */
  'flow_for_loop': '#0078d4',

  /** Sequence 序列节点 */
  'flow_sequence': '#0078d4',

  /** If 条件节点 */
  'flow_if': '#0078d4',

  /** 加法运算节点 */
  'math_add': '#9e54e8',

  /** 减法运算节点 */
  'math_subtract': '#9e54e8',

  /** 乘法运算节点 */
  'math_multiply': '#9e54e8',

  /** 除法运算节点 */
  'math_divide': '#9e54e8',

  /** 比较运算节点 */
  'math_compare': '#9e54e8',

  /** 获取变量节点 */
  'var_get': '#f44336',

  /** 设置变量节点 */
  'var_set': '#f44336',

  /** 创建变量节点 */
  'var_create': '#f44336',

  /** 打印节点 */
  'print': '#ff6b6b',

  /** 返回节点 */
  'return': '#ff6b6b',

  /** 注释节点 */
  'comment': '#ff6b6b',

  /** 字符串数据节点 */
  'data_string': '#00bcd4',

  /** 数字数据节点 */
  'data_number': '#00bcd4',

  /** 布尔数据节点 */
  'data_boolean': '#00bcd4',

  /** 数组数据节点 */
  'data_array': '#00bcd4',

  /** Number → String 转换节点 */
  'convert_number_to_string': '#ff9800',

  /** String → Number 转换节点 */
  'convert_string_to_number': '#ff9800',

  /** Boolean → String 转换节点 */
  'convert_boolean_to_string': '#ff9800',

  /** String → Boolean 转换节点 */
  'convert_string_to_boolean': '#ff9800',

  /** Number → Boolean 转换节点 */
  'convert_number_to_boolean': '#ff9800',

  /** Boolean → Number 转换节点 */
  'convert_boolean_to_number': '#ff9800'
} as const

/**
 * 数据类型颜色配置
 * 用于 Pin 连接点和连接线颜色
 */
export const DATA_TYPE_COLORS = {
  /** 布尔值 */
  boolean: '#76b900',

  /** 数字 */
  number: '#9e54e8',

  /** 字符串 */
  string: '#ffcc00',

  /** 数组 */
  array: '#e07c3c',

  /** 对象 */
  object: '#0078d4',

  /** 任意类型 */
  any: '#666666',

  /** 执行流 */
  exec: '#ffffff',

  /** 默认颜色 */
  default: '#666666'
} as const

/**
 * Pin 连接点配置
 */
export const PIN_CONFIG = {
  /** 数据 Pin 尺寸 */
  dataSize: {
    width: '12px',
    height: '12px'
  },

  /** 执行流 Pin 尺寸 */
  execSize: {
    width: '14px',
    height: '14px'
  },

  /** Pin 边框宽度 */
  borderWidth: '2px',

  /** Pin 标签字体大小 */
  labelFontSize: '10px',

  /** Pin 标签颜色 */
  labelColor: '#a0a0a0',

  /** 执行流 Pin 标签颜色 */
  execLabelColor: '#d0d0d0',

  /** Pin 容器高度 */
  containerHeight: '22px',

  /** Pin 标签偏移（连接点宽度的2倍） */
  labelOffset: '24px',

  /** Pin 容器内边距 */
  containerPadding: '0 2px',

  /** Pin 容器间距 */
  containerGap: '1px',

  /** Pin 间距 */
  pinGap: '6px'
} as const

/**
 * 连接线样式配置
 */
export const EDGE_CONFIG = {
  /** 连接线宽度 */
  strokeWidth: 2,

  /** 连接线默认颜色 */
  defaultColor: '#666666',

  /** 连接线类型 */
  type: 'default',

  /** 连接线动画效果 */
  animated: false,

  /** 连接线圆角半径 */
  borderRadius: 0.5,

  /** 连接线样式 */
  style: 'smoothstep'
} as const

/**
 * 节点样式配置
 */
export const NODE_CONFIG = {
  /** 节点背景色 */
  backgroundColor: 'rgba(30, 30, 30, 0.8)',

  /** 节点边框颜色 */
  borderColor: '#333333',

  /** 节点圆角 */
  borderRadius: '6px',

  /** 节点最小宽度 */
  minWidth: '180px',

  /** 节点阴影 */
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)',

  /** 节点悬停阴影 */
  hoverBoxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',

  /** 节点选中边框颜色 */
  selectedBorderColor: '#ff9800',

  /** 节点选中阴影 */
  selectedBoxShadow: '0 0 0 1.5px rgba(255, 152, 0, 0.6), 0 4px 16px rgba(0, 0, 0, 0.6)',

  /** 节点标题栏内边距 */
  headerPadding: '6px 12px',

  /** 节点标题字体大小 */
  headerFontSize: '11px',

  /** 节点标题字体颜色 */
  headerColor: '#ffffff',

  /** 节点标题阴影 */
  headerTextShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',

  /** 节点标题字母间距 */
  headerLetterSpacing: '0.3px',

  /** 节点标题字体粗细 */
  headerFontWeight: '600',

  /** 节点标题文本转换 */
  headerTextTransform: 'uppercase',

  /** 节点标题栏圆角 */
  headerBorderRadius: '5px 5px 0 0',

  /** 节点主体内边距 */
  bodyPadding: '6px 0',

  /** 节点主体间距 */
  bodyGap: '8px',

  /** 节点内边距 */
  padding: '4px 0',

  /** 节点左右内边距 */
  paddingX: '12px',

  /** 节点右侧内边距 */
  paddingRight: '0',

  /** 节点最小内容宽度 */
  minContentWidth: '16px'
} as const

/**
 * Handle 配置
 */
export const HANDLE_CONFIG = {
  /** Handle z-index */
  zIndex: 10,

  /** Handle 悬停缩放比例 */
  hoverScale: 1.15,

  /** Handle 悬停亮度 */
  hoverBrightness: 1.2,

  /** Handle 悬停过渡时间 */
  hoverTransition: 'transform 0.1s ease, filter 0.1s ease',

  /** Handle 垂直对齐位置 */
  verticalAlign: '50%',

  /** 左侧 Handle transform */
  leftTransform: 'translate(0%, -50%)',

  /** 右侧 Handle transform */
  rightTransform: 'translate(0%, -50%)',

  /** 左侧 Handle 悬停 transform */
  leftHoverTransform: 'translate(0%, -50%) scale(1.15)',

  /** 右侧 Handle 悬停 transform */
  rightHoverTransform: 'translate(0%, -50%) scale(1.15)'
} as const

/**
 * 画布配置
 */
export const CANVAS_CONFIG = {
  /** 画布背景色 */
  backgroundColor: '#1a1a1a',

  /** 网格颜色 */
  gridColor: '#2a2a2a',

  /** 网格大小 */
  gridSize: 20,

  /** 最小缩放比例 */
  minZoom: 0.1,

  /** 最大缩放比例 */
  maxZoom: 2,

  /** 默认缩放比例 */
  defaultZoom: 1
} as const

/**
 * 小地图配置
 */
export const MINIMAP_CONFIG = {
  /** 小地图背景颜色 */
  backgroundColor: 'rgba(26, 26, 26, 0.9)',

  /** 小地图边框颜色 */
  borderColor: '#444444',

  /** 小地图边框宽度 */
  borderWidth: '1px',

  /** 小地图遮罩颜色 */
  maskColor: 'rgba(0, 120, 212, 0.2)',

  /** 小地图节点圆角 */
  nodeBorderRadius: '2px',

  /** 小地图宽度 */
  width: 200,

  /** 小地图高度 */
  height: 150,

  /** 小地图位置 */
  position: 'bottom-right' as const
} as const

/**
 * 获取节点类型颜色
 * 优先使用具体节点类型的颜色，如果找不到则使用通用类型的颜色
 */
export function getNodeTypeColor(nodeType: string): string {
  // 首先尝试获取具体节点类型的颜色
  if (nodeType && NODE_TYPE_COLORS[nodeType as keyof typeof NODE_TYPE_COLORS]) {
    return NODE_TYPE_COLORS[nodeType as keyof typeof NODE_TYPE_COLORS]
  }

  // 如果没有具体节点的颜色，返回默认颜色
  return NODE_TYPE_COLORS.default
}

/**
 * 获取数据类型颜色
 */
export function getDataTypeColor(dataType: string): string {
  return DATA_TYPE_COLORS[dataType as keyof typeof DATA_TYPE_COLORS] || DATA_TYPE_COLORS.default
}
