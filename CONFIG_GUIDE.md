# 蓝图编辑器配置指南

## 概述

蓝图编辑器的所有样式和配置都集中管理在 `src/config/blueprint.ts` 文件中，方便统一调整和自定义。

> **当前版本**: v1.0.0
> **最后更新**: 2025-02-22
> **状态**: 已实现并在使用中

## 配置模块

### 1. 节点类型颜色 (NODE_TYPE_COLORS)

控制不同类型节点的标题栏背景色。

```typescript
export const NODE_TYPE_COLORS = {
  event: '#76b900',      // 事件节点 - 绿色
  flow: '#0078d4',       // 流程控制 - 蓝色
  operator: '#9e54e8',  // 运算符 - 紫色
  variable: '#f44336',   // 变量 - 红色
  common: '#ff6b6b',     // 常用 - 粉色
  data: '#00bcd4',        // 数据 - 青色
  default: '#5c5c5c'     // 默认颜色
}
```

**使用方式**：在组件中导入 `getNodeTypeColor()` 函数
```typescript
import { getNodeTypeColor } from '@/config/blueprint'
const color = getNodeTypeColor('event')  // 返回 '#76b900'
```

### 2. 数据类型颜色 (DATA_TYPE_COLORS)

控制 Pin 连接点和连接线的颜色。

```typescript
export const DATA_TYPE_COLORS = {
  boolean: '#76b900',   // 布尔值 - 绿色
  number: '#9e54e8',    // 数字 - 紫色
  string: '#ffcc00',     // 字符串 - 黄色
  array: '#e07c3c',      // 数组 - 橙色
  object: '#0078d4',     // 对象 - 蓝色
  any: '#666666',       // 任意类型 - 灰色
  exec: '#ffffff',       // 执行流 - 白色
  default: '#666666'     // 默认颜色
}
```

**使用方式**：在组件中导入 `getDataTypeColor()` 函数
```typescript
import { getDataTypeColor } from '@/config/blueprint'
const color = getDataTypeColor('number')  // 返回 '#9e54e8'
```

### 3. Pin 连接点配置 (PIN_CONFIG)

控制 Pin 的尺寸、边框、标签等样式。

```typescript
export const PIN_CONFIG = {
  dataSize: { width: '12px', height: '12px' },  // 数据 Pin 尺寸
  execSize: { width: '14px', height: '14px' },  // 执行流 Pin 尺寸
  borderWidth: '2px',                         // Pin 边框宽度
  labelFontSize: '10px',                        // Pin 标签字体大小
  labelColor: '#a0a0a0',                      // Pin 标签颜色
  execLabelColor: '#d0d0d0',                  // 执行流 Pin 标签颜色
  containerHeight: '22px',                      // Pin 容器高度
  labelOffset: '24px',                          // Pin 标签偏移
  containerPadding: '0 2px',                    // Pin 容器内边距
  containerGap: '1px',                         // Pin 容器间距
  pinGap: '6px'                               // Pin 间距
}
```

### 4. 连接线配置 (EDGE_CONFIG)

控制连接线的宽度和样式。

```typescript
export const EDGE_CONFIG = {
  strokeWidth: 2,           // 连接线宽度
  defaultColor: '#666666',  // 默认连接线颜色
  type: 'default',          // 连接线类型
  animated: false,          // 动画效果
  borderRadius: 0.5,       // 圆角半径
  style: 'smoothstep'       // 连接线样式
}
```

### 5. 节点配置 (NODE_CONFIG)

控制节点的背景、边框、阴影等样式。

```typescript
export const NODE_CONFIG = {
  backgroundColor: '#1e1e1e',              // 节点背景色
  borderColor: '#333333',                    // 节点边框颜色
  borderRadius: '6px',                      // 节点圆角
  minWidth: '180px',                        // 节点最小宽度
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)',  // 节点阴影
  hoverBoxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',  // 悬停阴影
  selectedBorderColor: '#ff9800',            // 选中边框颜色
  selectedBoxShadow: '...',                  // 选中阴影
  headerPadding: '6px 12px',               // 标题栏内边距
  headerFontSize: '11px',                   // 标题字体大小
  headerColor: '#ffffff',                   // 标题字体颜色
  headerTextShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',  // 标题阴影
  headerLetterSpacing: '0.3px',            // 标题字母间距
  bodyPadding: '6px 0',                    // 主体内边距
  bodyGap: '8px',                         // 主体间距
  padding: '4px 0',                      // 节点内边距
  paddingX: '12px',                       // 左右内边距
  paddingRight: '0',                      // 右内边距
  minContentWidth: '16px'                   // 最小内容宽度
}
```

### 6. Handle 配置 (HANDLE_CONFIG)

控制 Handle 的定位和悬停效果。

```typescript
export const HANDLE_CONFIG = {
  zIndex: 10,                              // Handle z-index
  hoverScale: 1.15,                         // 悬停缩放比例
  hoverBrightness: 1.2,                      // 悬停亮度
  hoverTransition: 'transform 0.1s ease, filter 0.1s ease',  // 过渡动画
  verticalAlign: '50%',                       // 垂直对齐
  leftTransform: 'translate(0%, -50%)',       // 左侧 Handle transform
  rightTransform: 'translate(0%, -50%)',      // 右侧 Handle transform
  leftHoverTransform: 'translate(0%, -50%) scale(1.15)',   // 左侧悬停
  rightHoverTransform: 'translate(0%, -50%) scale(1.15)'    // 右侧悬停
}
```

### 7. 画布配置 (CANVAS_CONFIG)

控制画布的背景、网格、缩放等。

```typescript
export const CANVAS_CONFIG = {
  backgroundColor: '#1a1a1a',  // 画布背景色
  gridColor: '#2a2a2a',         // 网格颜色
  gridSize: 20,                   // 网格大小
  minZoom: 0.1,                  // 最小缩放
  maxZoom: 2,                    // 最大缩放
  defaultZoom: 1                  // 默认缩放
}
```

## 工具函数

### getNodeTypeColor(nodeType: string): string

根据节点类型获取对应的颜色。

```typescript
import { getNodeTypeColor } from '@/config/blueprint'
const color = getNodeTypeColor('event')  // '#76b900'
```

### getDataTypeColor(dataType: string): string

根据数据类型获取对应的颜色。

```typescript
import { getDataTypeColor } from '@/config/blueprint'
const color = getDataTypeColor('number')  // '#9e54e8'
```

## 已使用全局配置的组件

✅ `src/components/canvas/BlueprintNode.vue` - 节点组件
✅ `src/components/canvas/BlueprintCanvas.vue` - 画布组件
✅ `src/components/canvas/ContextMenu.vue` - 右键菜单
✅ `src/components/layout/LeftPanel.vue` - 左侧节点面板
✅ `src/stores/blueprint.ts` - 状态管理

## 自定义样式

只需修改 `src/config/blueprint.ts` 文件中的对应配置值，所有组件会自动应用新的样式。

例如，要修改节点背景色：
```typescript
export const NODE_CONFIG = {
  backgroundColor: '#252525',  // 修改这里
  // ...
}
```

要修改数据类型颜色：
```typescript
export const DATA_TYPE_COLORS = {
  number: '#e91e63',  // 修改这里，将数字类型改为粉红色
  // ...
}
```

## 注意事项

1. 所有颜色值使用 CSS 格式（十六进制或颜色名称）
2. 尺寸值使用带单位的字符串（如 '12px', '2px'）
3. 修改后所有使用该配置的组件会自动更新
4. 建议保持颜色方案的一致性，遵循设计系统
