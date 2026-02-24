# 节点代码参考 - 扩展部分

本文档是对 NODE_CODE_REFERENCE.md 的补充，包含自定义节点扩展和调试信息。

---

## 自定义节点扩展

如果要添加新的自定义节点类型，需要：

### 1. 在 `nodeCodeGenerators` 中添加执行流节点代码生成器

```typescript
// src/stores/blueprint.ts

const nodeCodeGenerators = {
  // ... 现有节点

  // 添加新的执行流节点
  'custom_node_type': generateCustomNodeCode,
}

function generateCustomNodeCode(node: any, visited: Set<string>): string {
  // 1. 获取输入值
  const inputValue = getPinValue(node.id, 'input') || 'null'

  // 2. 生成节点代码
  const nodeCode = `// Custom logic: ${node.data.label}
customFunction(${inputValue});`

  // 3. 找到下一个执行节点
  const execEdge = edges.value.find(e => e.source === node.id && e.sourceHandle === 'exec')
  if (execEdge) {
    const nextNode = nodes.value.find(n => n.id === execEdge.target)
    if (nextNode) {
      return nodeCode + '\n' + generateExecutionFlow(nextNode, visited)
    }
  }

  return nodeCode
}
```

### 2. 在 `nodeValueGenerators` 中添加值节点代码生成器

```typescript
// src/stores/blueprint.ts

const nodeValueGenerators = {
  // ... 现有节点

  // 添加新的值节点
  'custom_value_node': generateCustomValue,
}

function generateCustomValue(node: any): string {
  const value = (node.data as any).value
  // 生成对应的值表达式
  return `customValue(${JSON.stringify(value)})`
}
```

### 3. 在节点定义中添加 Pin 配置

```typescript
// src/stores/blueprint.ts

function getPinInputs(type: string): any[] {
  const pinInputs: Record<string, any[]> = {
    // ... 现有节点
    'custom_node_type': [
      { id: 'input', name: 'Input', type: 'data', dataType: 'string', required: true },
      { id: 'exec', name: 'Exec', type: 'execution', required: true }
    ],
  }
  return pinInputs[type] || []
}

function getPinOutputs(type: string): any[] {
  const pinOutputs: Record<string, any[]> = {
    // ... 现有节点
    'custom_node_type': [
      { id: 'exec', name: 'Exec', type: 'execution' },
      { id: 'output', name: 'Output', type: 'data', dataType: 'string' }
    ],
  }
  return pinOutputs[type] || []
}
```

---

## 调试编译器

### 查看生成的代码

点击编译按钮后，打开浏览器控制台可以看到生成的代码：

```javascript
console.log('Generated code:\n', code)
```

### 常见问题

#### 1. 生成的代码有语法错误

**原因**: 节点连接有问题或代码生成器有 bug

**解决方法**:
- 检查节点连接是否正确
- 检查 Pin 类型是否匹配
- 查看控制台错误信息

#### 2. 生成的代码为空

**原因**: 没有事件节点或事件节点没有连接

**解决方法**:
- 确保至少有一个 `event_begin` 或 `event_tick` 节点
- 确保事件节点的 `exec` 输出有连接

#### 3. 循环检测警告

**原因**: 节点图中存在循环引用

**解决方法**:
- 检查节点连接，避免形成循环
- 编译器会检测并标记循环节点

---

## 总结

本编译器使用以下策略生成代码：

1. **从事件节点开始遍历** - 所有执行流从事件节点开始
2. **递归生成执行流** - 按照 exec 连接递归生成代码
3. **按需生成值表达式** - 数据节点和运算节点只在需要时生成表达式
4. **拼接成类结构** - 最终生成一个 ES6 JavaScript 类

所有节点类型都有对应的代码生成器，可以轻松扩展新的节点类型。
