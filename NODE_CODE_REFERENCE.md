# 节点代码参考

本文档整理了所有系统节点的编译代码模板，以及编译器的工作原理。

## 目录
- [节点分类](#节点分类)
- [编译器架构](#编译器架构)
- [完整代码示例](#完整代码示例)
- [自定义节点扩展](#自定义节点扩展)

## 节点分类

### 1. 事件节点 (Events)

#### event_begin - 开始事件
- **输入**: 无
- **输出**: `exec` (执行流)
- **代码模板**:
```javascript
begin() {
  // 连接的节点代码
}
```

#### event_tick - Tick事件
- **输入**: 无
- **输出**: `exec` (执行流)
- **代码模板**:
```javascript
tick() {
  // 连接的节点代码
}
```

---

### 2. 流程控制节点 (Flow Control)

#### flow_sequence - 序列
- **输入**: `exec` (执行流)
- **输出**: `exec` (执行流)
- **代码模板**:
```javascript
// 直接传递到下一个节点
nextNode()
```

#### flow_for_loop - For循环
- **输入**: `index` (循环次数, 可选), `exec` (执行流)
- **输出**: `exec` (循环体), `completed` (循环完成), `index` (当前索引)
- **代码模板**:
```javascript
for (let i = 0; i < count; i++) {
  // 循环体代码
}
// 循环完成后的代码
```

#### flow_branch - 分支
- **输入**: `condition` (布尔条件), `exec` (执行流)
- **输出**: `true` (条件为真), `false` (条件为假)
- **代码模板**:
```javascript
if (condition) {
  // true 分支代码
} else {
  // false 分支代码
}
```

#### flow_if - 条件判断
- **输入**: `condition` (布尔条件), `exec` (执行流)
- **输出**: `true` (条件为真), `false` (条件为假)
- **代码模板**: (同 Branch)
```javascript
if (condition) {
  // true 分支代码
} else {
  // false 分支代码
}
```

---

### 3. 数学运算节点 (Math Operators)

#### math_add - 加法
- **输入**: `a` (数字), `b` (数字)
- **输出**: `result` (数字)
- **代码模板**:
```javascript
(a + b)
```

#### math_subtract - 减法
- **输入**: `a` (数字), `b` (数字)
- **输出**: `result` (数字)
- **代码模板**:
```javascript
(a - b)
```

#### math_multiply - 乘法
- **输入**: `a` (数字), `b` (数字)
- **输出**: `result` (数字)
- **代码模板**:
```javascript
(a * b)
```

#### math_divide - 除法
- **输入**: `a` (数字), `b` (数字)
- **输出**: `result` (数字)
- **代码模板**:
```javascript
(a / b)
```

#### math_compare - 比较
- **输入**: `a` (任意值), `b` (任意值)
- **输出**: `result` (布尔值)
- **代码模板**:
```javascript
(a === b)
```

---

### 4. 变量节点 (Variables)

#### var_get - 获取变量
- **输入**: 无
- **输出**: `value` (任意值)
- **代码模板**:
```javascript
var_nodeId
```

#### var_set - 设置变量
- **输入**: `value` (任意值), `exec` (执行流)
- **输出**: `exec` (执行流)
- **代码模板**:
```javascript
const var_nodeId = value;
// 后续节点代码
```

#### var_create - 创建变量
- **输入**: `initialValue` (初始值, 可选)
- **输出**: `value` (任意值)
- **代码模板**:
```javascript
// 目前未实现
```

---

### 5. 输出节点 (Output)

#### print - 打印
- **输入**: `message` (字符串), `exec` (执行流)
- **输出**: `exec` (执行流)
- **代码模板**:
```javascript
console.log(message);
// 后续节点代码
```

#### return - 返回
- **输入**: `value` (任意值, 可选), `exec` (执行流)
- **输出**: 无
- **代码模板**:
```javascript
return value;
```

---

### 6. 数据节点 (Data)

#### data_string - 字符串
- **输入**: 无
- **输出**: `value` (字符串)
- **代码模板**:
```javascript
"value"
```

#### data_number - 数字
- **输入**: 无
- **输出**: `value` (数字)
- **代码模板**:
```javascript
123
```

#### data_boolean - 布尔值
- **输入**: 无
- **输出**: `value` (布尔值)
- **代码模板**:
```javascript
true  // 或 false
```

#### data_array - 数组
- **输入**: 无
- **输出**: `value` (数组)
- **代码模板**:
```javascript
[1, 2, 3]
```

---

### 7. 类型转换节点 (Type Conversion)

#### convert_number_to_string - 数字转字符串
- **输入**: `input` (数字)
- **输出**: `output` (字符串)
- **代码模板**:
```javascript
String(value)
```

#### convert_string_to_number - 字符串转数字
- **输入**: `input` (字符串)
- **输出**: `output` (数字)
- **代码模板**:
```javascript
Number(value)
```

#### convert_boolean_to_string - 布尔值转字符串
- **输入**: `input` (布尔值)
- **输出**: `output` (字符串)
- **代码模板**:
```javascript
String(value)
```

#### convert_string_to_boolean - 字符串转布尔值
- **输入**: `input` (字符串)
- **输出**: `output` (布尔值)
- **代码模板**:
```javascript
Boolean(value)
```

#### convert_number_to_boolean - 数字转布尔值
- **输入**: `input` (数字)
- **输出**: `output` (布尔值)
- **代码模板**:
```javascript
Boolean(value)
```

#### convert_boolean_to_number - 布尔值转数字
- **输入**: `input` (布尔值)
- **输出**: `output` (数字)
- **代码模板**:
```javascript
Number(value)
```

---

## 完整代码示例

### 示例 1: 简单的打印

**节点连接**:
```
event_begin → data_string("Hello") → print
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin()
  }

  begin() {
    console.log("Hello");
  }
}

const blueprint = new Blueprint()
```

### 示例 2: For 循环打印

**节点连接**:
```
event_begin → flow_for_loop → print
               ↑           ↓
         data_number(5)  event_end
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin()
  }

  begin() {
    for (let i = 0; i < 5; i++) {
      console.log("Index: " + i);
    }
  }
}

const blueprint = new Blueprint()
```

### 示例 3: 条件分支

**节点连接**:
```
event_begin → data_boolean(true) → flow_branch
                                       ↓       ↓
                              print(true)  print(false)
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin()
  }

  begin() {
    if (true) {
      console.log("true");
    } else {
      console.log("false");
    }
  }
}

const blueprint = new Blueprint()
```

### 示例 4: 数学运算

**节点连接**:
```
event_begin → math_add ← data_number(10)
               ↓          ↓
           print      data_number(5)
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin()
  }

  begin() {
    console.log((10 + 5));
  }
}

const blueprint = new Blueprint()
```

### 示例 5: 类型转换

**节点连接**:
```
event_begin → data_number(123) → convert_number_to_string → print
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin()
  }

  begin() {
    console.log(String(123));
  }
}

const blueprint = new Blueprint()
```

### 示例 6: 多个事件

**节点连接**:
```
event_begin1 → print("Event 1")
event_begin2 → print("Event 2")
```

**生成代码**:
```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: 2025-01-01T00:00:00.000Z
 * Events: begin, begin
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    this.begin();
    this.begin();
  }

  begin() {
    console.log("Event 1");
  }

  begin() {
    console.log("Event 2");
  }
}

const blueprint = new Blueprint()
```

---

## 编译器架构

### 代码生成流程

```
1. 查找事件节点 (event_begin, event_tick)
   ↓
2. 对每个事件节点生成代码
   ↓
3. 递归生成执行流 (follow exec connections)
   ↓
4. 生成值表达式 (data nodes, math nodes, convert nodes)
   ↓
5. 拼接成完整的 JavaScript 代码
```

### 关键函数

| 函数名 | 说明 |
|--------|------|
| `compile()` | 主编译函数，返回完整的 JavaScript 代码 |
| `generateExecutionFlow(node, visited)` | 生成节点的执行流代码（递归） |
| `getNodeValueExpression(nodeId)` | 获取节点的值表达式 |
| `getPinValue(nodeId, pinId)` | 获取 Pin 连接的值表达式 |
| `generateCode(body, eventNodes)` | 生成最终的 JavaScript 类代码 |
| `getNodeCodeName(label)` | 将节点标签转换为合法的标识符 |
| `indent(code, spaces)` | 缩进代码 |

### 节点类型分类

#### 执行流节点 (Execution Flow Nodes)
这些节点有 `exec` 输入/输出，生成可执行代码：
- 事件节点: `event_begin`, `event_tick`
- 流程控制: `flow_sequence`, `flow_for_loop`, `flow_branch`, `flow_if`
- 变量操作: `var_set`
- 输出: `print`, `return`

#### 值节点 (Value Expression Nodes)
这些节点生成值表达式，不生成可执行代码：
- 数据节点: `data_string`, `data_number`, `data_boolean`, `data_array`
- 数学运算: `math_add`, `math_subtract`, `math_multiply`, `math_divide`, `math_compare`
- 类型转换: `convert_*` 系列节点
- 变量获取: `var_get`

### 代码生成器映射表

#### 执行流节点代码生成器
```typescript
const nodeCodeGenerators = {
  'event_begin': generateEventNodeCode,
  'event_tick': generateEventNodeCode,
  'flow_sequence': generateSequenceCode,
  'flow_for_loop': generateForLoopCode,
  'flow_branch': generateBranchCode,
  'flow_if': generateBranchCode,
  'var_set': generateVarSetCode,
  'print': generatePrintCode,
  'return': generateReturnCode,
}
```

#### 值节点代码生成器
```typescript
const nodeValueGenerators = {
  'data_string': generateStringValue,
  'data_number': generateNumberValue,
  'data_boolean': generateBooleanValue,
  'data_array': generateArrayValue,
  'math_add': (n) => generateMathExpression(n, '+'),
  'math_subtract': (n) => generateMathExpression(n, '-'),
  'math_multiply': (n) => generateMathExpression(n, '*'),
  'math_divide': (n) => generateMathExpression(n, '/'),
  'math_compare': generateCompareExpression,
  'convert_number_to_string': (n) => generateConvertExpression(n, 'String'),
  'convert_string_to_number': (n) => generateConvertExpression(n, 'Number'),
  'convert_boolean_to_string': (n) => generateConvertExpression(n, 'String'),
  'convert_string_to_boolean': (n) => generateConvertExpression(n, 'Boolean'),
  'convert_number_to_boolean': (n) => generateConvertExpression(n, 'Boolean'),
  'convert_boolean_to_number': (n) => generateConvertExpression(n, 'Number'),
  'var_get': generateVarGetExpression,
}
```

### 生成的代码结构

```javascript
/**
 * Auto-generated code from WeaveGraph
 * Generated at: [timestamp]
 * Events: [event_names]
 */

class Blueprint {
  constructor() {
    this.init()
  }

  init() {
    // 调用所有事件方法
    this.event1();
    this.event2();
  }

  // 事件方法
  event1() {
    // 事件1的执行流代码
  }

  event2() {
    // 事件2的执行流代码
  }
}

const blueprint = new Blueprint()
```
