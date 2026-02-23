
# 织图 (WeaveGraph)

[![GitHub license](https://img.shields.io/github/license/Sogrey/WeaveGraph)](https://github.com/Sogrey/WeaveGraph/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Sogrey/WeaveGraph)](https://github.com/Sogrey/WeaveGraph/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/Sogrey/WeaveGraph)](https://github.com/Sogrey/WeaveGraph/issues)

## 一、项目简述
**织图 (WeaveGraph)** 是一款轻量、高效的Web端可视化蓝图编程引擎，核心灵感源自虚幻引擎蓝图思想，以「节点编织逻辑、可视化构建脚本」为核心理念，聚焦**快速验证、轻量化开发**场景。区别于传统代码编写模式，织图通过拖拽节点、连接端点（执行端点/数据端点）的方式，让非专业开发者（如美术、运营）或快速开发需求的工程师，无需编写冗长代码即可完成逻辑编排，同时支持将可视化蓝图一键编译为可执行的JS代码，并适配Web/Node.js双环境，大幅降低简单应用（如聊天机器人、Serverless脚本、轻量自动化工具）的开发与维护成本。

## 二、开发进度

### 当前版本: v0.1.0-alpha (Phase 1 开发中)

#### ✅ 已完成功能

**1. 核心编辑器**
- ✅ 基于Vue Flow的画布渲染引擎
- ✅ 节点拖拽、移动、删除、复制功能
- ✅ Pin端点智能连接（自动识别可连接类型）
- ✅ 画布缩放、平移、居中视图
- ✅ 右键菜单（画布/节点/Pin菜单）

**2. 节点系统**
- ✅ 事件节点（Begin, Tick）
- ✅ 流程控制节点（Branch, For Loop, If, Sequence）
- ✅ 数学运算节点（Add, Subtract, Multiply, Divide, Compare）
- ✅ 变量节点（Get Variable, Set Variable, Create Variable）
- ✅ 常量节点（String, Number, Boolean, Array）
- ✅ 工具节点（Print, Return）
- ✅ 类型转换节点（Number↔String, Boolean↔String, Number↔Boolean）

**3. 连接系统**
- ✅ 执行流和数据流连接验证
- ✅ 数据类型兼容性检查
- ✅ 相同类型pin直接连接支持
- ✅ 自动插入类型转换节点
- ✅ 执行流独占连接（新的连接会自动断开旧连接）

**4. 视觉设计**
- ✅ 节点类型颜色分类（事件/流程/运算/变量/常量）
- ✅ Pin数据类型颜色标识（Exec/Boolean/Number/String等）
- ✅ 小地图节点颜色与节点头部颜色同步
- ✅ 连接线颜色根据数据类型显示
- ✅ 已连接pin口实心显示，未连接空心显示
- ✅ 连接线悬停加粗效果
- ✅ 连接线双击删除功能

**5. 状态管理**
- ✅ 蓝图保存/导入/导出（JSON格式）
- ✅ 节点和边的选择管理
- ✅ 画布视口状态同步
- ✅ 局部存储自动保存

**6. 配置系统**
- ✅ 全局颜色配置（节点类型/数据类型/Pin/边）
- ✅ 节点样式配置（背景/边框/字体/阴影等）
- ✅ 画布配置（背景/网格/缩放范围）
- ✅ 可轻松自定义所有样式

#### 🚧 开发中

**Phase 2 - 编译与执行**
- ⏳ 编译引擎架构设计
- ⏳ 蓝图→JS代码转换
- ⏳ 变量管理器
- ⏳ Web端代码执行
- ⏳ Node.js环境适配

**Phase 3 - 节点系统增强**
- ⏳ 自动节点生成系统（从函数/类/常量自动生成节点）
- ⏳ 函数分析器
- ⏳ 类分析器
- ⏳ 常量分析器
- ⏳ JSDoc 注释解析
- ⏳ 类型推断系统

**Phase 4 - 编辑器增强**
- ⏳ 撤销/重做（History Manager）
- ⏳ 变量管理面板
- ⏳ 属性编辑面板
- ⏳ 快捷键系统优化
- ⏳ 节点搜索功能

**Phase 4 - 插件系统**
- ⏳ 插件接口设计
- ⏳ 插件管理器
- ⏳ 节点插件加载
- ⏳ 示例插件开发

**Phase 5 - 部署与打包**
- ⏳ 项目打包生成器
- ⏳ Serverless部署适配
- ⏳ 一键部署功能
- ⏳ 网络节点（HTTP, WebSocket）

#### 📅 计划中

- 撤销/重做历史记录
- 更多运算节点（逻辑/字符串/数组操作）
- 数据库集成节点
- 第三方API集成（OpenAI等）
- 多语言代码生成（Python, Go等）
- 实时协作编辑
- 项目模板系统

## 三、快速开始

### 安装依赖
```bash
pnpm install
```

### 启动开发服务器
```bash
pnpm dev
```

### 构建生产版本
```bash
pnpm build
```

### 使用说明
1. 从左侧节点库拖拽节点到画布
2. 连接节点的Pin端点（执行流用白色，数据流用对应颜色）
3. 双击连接线可以删除连接
4. 右键画布/节点查看更多选项
5. 使用工具栏保存/加载蓝图

## 四、技术栈

- **前端框架**: Vue 3.5 + TypeScript 5.9
- **状态管理**: Pinia 3.0
- **画布渲染**: Vue Flow
- **构建工具**: Vite 7.0
- **包管理**: pnpm workspace
- **代码规范**: ESLint 9 + oxlint + Prettier

## 五、项目结构

```
weave-graph/
├── src/
│   ├── components/     # Vue组件
│   │   ├── canvas/     # 画布相关组件
│   │   │   ├── BlueprintCanvas.vue    # 画布主组件
│   │   │   ├── BlueprintNode.vue     # 节点组件
│   │   │   └── ContextMenu.vue        # 右键菜单
│   │   └── layout/      # 布局组件
│   │       ├── MainLayout.vue
│   │       ├── MainToolbar.vue
│   │       └── LeftPanel.vue
│   ├── stores/         # Pinia状态管理
│   │   └── blueprint.ts
│   ├── config/          # 配置文件
│   │   └── blueprint.ts  # 全局样式/颜色配置
│   ├── assets/          # 静态资源
│   └── views/           # 页面视图
├── "Development Guide"/ # 开发指南文档
│   ├── 01-全局开发指南.md
│   ├── 02-节点开发指南.md
│   ├── 03-编译引擎设计.md
│   ├── 04-插件系统设计.md
│   └── 05-UI设计规范.md
└── CONFIG_GUIDE.md      # 配置指南
```

## 六、已支持的节点列表

### 事件节点
- ✅ Begin - 蓝图执行入口
- ✅ Tick - 每帧更新

### 流程控制节点
- ✅ Branch - 条件分支
- ✅ For Loop - 循环
- ✅ If - 条件判断
- ✅ Sequence - 顺序执行

### 数学运算节点
- ✅ Add (+) - 加法
- ✅ Subtract (-) - 减法
- ✅ Multiply (*) - 乘法
- ✅ Divide (/) - 除法
- ✅ Compare - 比较

### 变量节点
- ✅ Get Variable - 获取变量
- ✅ Set Variable - 设置变量
- ✅ Create Variable - 创建变量

### 常量节点
- ✅ String - 字符串常量
- ✅ Number - 数字常量
- ✅ Boolean - 布尔常量
- ✅ Array - 数组常量

### 类型转换节点
- ✅ Number → String
- ✅ String → Number
- ✅ Boolean → String
- ✅ String → Boolean
- ✅ Number → Boolean
- ✅ Boolean → Number

### 工具节点
- ✅ Print - 打印输出
- ✅ Return - 返回结果
- ✅ Comment - 注释节点

## 七、数据类型支持

| 类型 | 颜色 | 描述 |
|------|------|------|
| execution | ⚪ | 执行流（白色） |
| boolean | 🟢 | 布尔值（绿色） |
| number | 🟣 | 数字（紫色） |
| string | 🟡 | 字符串（黄色） |
| array | 🟠 | 数组（橙色） |
| object | 🔵 | 对象（蓝色） |
| any | ⚫ | 任意类型（灰色） |

## 八、快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl/Cmd + S | 保存蓝图 |
| Ctrl/Cmd + Z | 撤销（开发中） |
| Delete | 删除选中节点 |
| F | 居中视图 |
| Tab | 快速添加节点 |
| Escape | 取消选择 |

## 九、开发指南

详细的开发指南请参考 `Development Guide/` 目录：

- **全局开发指南**: 项目架构、开发路线图、技术选型
- **节点开发指南**: 如何开发自定义节点
- **编译引擎设计**: 蓝图到代码的编译流程
- **插件系统设计**: 插件开发和加载机制
- **UI设计规范**: 界面设计规范和组件规范

## 十、配置指南

全局配置文件 `CONFIG_GUIDE.md` 包含：
- 节点类型颜色配置
- 数据类型颜色配置
- Pin样式配置
- 连接线配置
- 节点样式配置
- 画布配置

所有配置集中在 `src/config/blueprint.ts` 文件中，方便统一调整和自定义。

## 十一、贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

**代码规范**:
- 遵循 ESLint 和 Prettier 配置
- 使用 TypeScript 类型注解
- 编写单元测试
- 更新相关文档

## 十二、许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](https://github.com/Sogrey/WeaveGraph/blob/main/LICENSE) 文件

## 十三、联系与反馈

- 📦 项目地址: [Sogrey/WeaveGraph](https://github.com/Sogrey/WeaveGraph)
- 🐛 问题反馈: [GitHub Issues](https://github.com/Sogrey/WeaveGraph/issues)
- 💬 功能建议: [GitHub Discussions](https://github.com/Sogrey/WeaveGraph/discussions)
- 📧 邮件: [提交 Issue](https://github.com/Sogrey/WeaveGraph/issues/new)

## 十四、致谢

- [Vue](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vue Flow](https://vueflow.dev/) - Vue 节点编辑器
- [Pinia](https://pinia.vuejs.org/) - Vue 状态管理库
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [虚幻引擎蓝图](https://docs.unrealengine.com/5.0/en-US/blueprints-visual-scripting-in-unreal-engine/) - 灵感来源

---

**织图 (WeaveGraph)** - 让可视化编程变得简单高效！
### 1. 项目定位与价值
| 维度         | 核心内容                                                                 |
|--------------|--------------------------------------------------------------------------|
| 目标人群     | ① 非专业开发人员（快速验证简单逻辑）；② 开发者（轻量化脚本快速开发）；③ 教育场景（可视化编程教学） |
| 核心价值     | 降低开发门槛、缩短验证周期、简化维护成本，实现「随用随编程」的轻量化开发体验                     |
| 差异化优势   | ① 纯Web端运行（无客户端依赖）；② 节点封装粒度灵活（基础逻辑+大粒度业务节点结合）；③ 一键编译/打包部署；④ 支持插件扩展       |

### 2. 核心功能模块
#### （1）蓝图编辑器核心
- 节点系统
  - 基础节点：Begin（起始）、Loop（循环）、Log（日志）、Return（返回）等核心逻辑节点
  - 节点定义：支持自定义节点（宽高、输入/输出端点、代码生成逻辑、前置依赖）
  - 端点设计：区分执行端点（控制代码执行顺序）、数据端点（传递变量/参数）
- 交互能力
  - 节点拖拽/移动/删除/复制
  - 端点智能连接（自动识别可连接类型，防错连）
  - 画布缩放/平移/重置
- 蓝图管理
  - 蓝图保存/导入/导出（JSON格式）
  - 历史记录（撤销/重做）

#### （2）代码编译与执行
- 编译引擎：将可视化蓝图逻辑一键编译为标准JS代码（支持ESModule/CommonJS）
- 依赖处理：自动收集节点依赖，生成标准化import/require语句（支持Skypack CDN）
- 多环境适配：编译结果兼容Web浏览器、Node.js双环境
- 实时预览：编辑器内直接运行编译后的代码，实时查看执行结果

#### （3）扩展与集成能力
- 插件系统：支持自定义节点插件、功能插件（如第三方服务集成节点）
- 打包部署：一键打包为可运行项目（含package.json、入口文件、README），支持部署至Serverless平台
- 变量管理：可视化定义/编辑变量，支持默认值、类型标注
- 第三方集成：预留常用服务节点（如HTTP请求、数据库操作、消息推送）

#### （4）工程化支持
- 文档体系：节点开发指南、编辑器使用手册、API文档
- 调试能力：节点级日志、编译错误定位、执行流程追踪
- 兼容性：低版本浏览器自动Polyfill补全

### 3. 技术架构
```
织图 (WeaveGraph)
├── 核心层（@weavegraph/core）
│   ├── 节点管理（NodeStore）：节点CRUD、位置管理、定义注册
│   ├── 连接管理（ConnectionStore）：端点连接关系维护
│   ├── 编译引擎（Compiler）：蓝图→JS代码转换、依赖处理
│   └── 画布渲染（Canvas）：基于Konva实现节点/连接可视化渲染
├── 扩展层（@weavegraph/plugin）
│   ├── 插件注册机制
│   ├── 自定义节点模板
│   └── 第三方服务适配插件
├── 应用层（@weavegraph/editor）
│   ├── 编辑器UI（React）
│   ├── 交互逻辑（拖拽/连接/快捷键）
│   └── 预览/打包/部署面板
└── 部署层
    ├── Web端预览（内置执行环境）
    ├── 代码打包（JSZip）
    └── Serverless一键部署适配
```

### 4. 开发与迭代路线
#### （1）基础版（MVP）
- 完成核心画布编辑器（节点拖拽/连接、基础逻辑节点）
- 实现蓝图→JS代码编译（支持Web环境）
- 基础交互（保存/导入、画布操作）

#### （2）进阶版
- 完善Node.js环境适配
- 插件系统开发（支持自定义节点扩展）
- 变量管理、历史记录、调试日志
- 一键打包（生成可运行项目包）

#### （3）生态版
- 丰富官方节点库（HTTP、数据库、第三方API）
- Serverless平台一键部署
- 多人协作编辑（可选）
- 低代码平台集成适配

### 5. 应用场景落地
- 轻量自动化脚本：如定时消息推送、数据同步、文件处理
- 聊天机器人：通过节点编排对话逻辑、数据源对接、回复规则
- 教学场景：可视化演示编程逻辑（循环、条件、变量）
- 快速原型验证：产品/设计人员快速验证业务逻辑，无需等待开发排期

### 6. 工程规范
- 技术栈：Vue 3 + TypeScript + Vue Flow（画布） + Pinia（状态管理）
- 代码规范：ESLint + Prettier，遵循模块化、可扩展设计
- 文档规范：API文档、节点开发手册、编辑器使用指南（VitePress构建）
- 发布规范：NPM包发布（核心库/编辑器/插件）、GitHub开源维护

## 三、核心设计原则
1. 轻量优先：无冗余依赖，保证Web端加载/运行速度；
2. 易用性：降低节点学习成本，核心节点逻辑贴近自然语言；
3. 扩展性：节点/插件/编译逻辑均可扩展，适配不同业务场景；
4. 兼容性：兼顾Web/Node.js，适配主流浏览器与Node版本。