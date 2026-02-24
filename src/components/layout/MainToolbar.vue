<template>
  <div class="main-toolbar">
    <div class="toolbar-left">
      <div class="toolbar-logo">
        <span class="logo-icon">🧵</span>
        <span class="logo-text">WeaveGraph</span>
      </div>

      <div class="toolbar-divider"></div>

      <!-- 文件菜单 -->
      <div class="toolbar-menu">
        <button
          class="menu-btn"
          :class="{ active: activeMenu === 'file' }"
          @click="toggleMenu('file')"
        >
          文件
        </button>
        <div v-if="activeMenu === 'file'" class="menu-dropdown">
          <div class="menu-item" @click="newBlueprint">新建</div>
          <div class="menu-item" @click="openBlueprint">打开</div>
          <div class="menu-item" @click="saveBlueprint">保存</div>
          <div class="menu-item" @click="exportBlueprint">导出</div>
          <div class="menu-divider"></div>
          <div class="menu-item" @click="exportCode">导出代码</div>
        </div>
      </div>

      <!-- 编辑菜单 -->
      <div class="toolbar-menu">
        <button
          class="menu-btn"
          :class="{ active: activeMenu === 'edit' }"
          @click="toggleMenu('edit')"
        >
          编辑
        </button>
        <div v-if="activeMenu === 'edit'" class="menu-dropdown">
          <div class="menu-item" @click="undo">撤销 (Ctrl+Z)</div>
          <div class="menu-item" @click="redo">重做 (Ctrl+Y)</div>
          <div class="menu-divider"></div>
          <div class="menu-item" @click="copyNodes">复制 (Ctrl+C)</div>
          <div class="menu-item" @click="pasteNodes">粘贴 (Ctrl+V)</div>
          <div class="menu-item" @click="deleteNodes">删除 (Delete)</div>
        </div>
      </div>

      <!-- 视图菜单 -->
      <div class="toolbar-menu">
        <button
          class="menu-btn"
          :class="{ active: activeMenu === 'view' }"
          @click="toggleMenu('view')"
        >
          视图
        </button>
        <div v-if="activeMenu === 'view'" class="menu-dropdown">
          <div class="menu-item" @click="centerView">居中视图 (F)</div>
          <div class="menu-item" @click="fitView">缩放到适合</div>
          <div class="menu-divider"></div>
          <div class="menu-item" @click="zoomIn">放大 (Ctrl++)</div>
          <div class="menu-item" @click="zoomOut">缩小 (Ctrl+-)</div>
          <div class="menu-item" @click="resetZoom">重置缩放</div>
        </div>
      </div>
    </div>

    <div class="toolbar-center">
      <!-- 搜索框 -->
      <div class="search-box">
        <input 
          v-model="searchQuery"
          type="text"
          placeholder="🔍 搜索节点 (Ctrl+F)"
          @keyup.enter="searchNodes"
        />
      </div>
    </div>

    <div class="toolbar-right">
      <!-- 编译按钮 -->
      <button class="toolbar-btn compile-btn" @click="compileBlueprint">
        <span class="btn-icon">⚡</span>
        <span class="btn-text">编译</span>
      </button>

      <!-- 运行按钮 -->
      <button class="toolbar-btn run-btn" @click="runBlueprint">
        <span class="btn-icon">▶️</span>
        <span class="btn-text">运行</span>
      </button>

      <div class="toolbar-divider"></div>

      <!-- 设置按钮 -->
      <button class="toolbar-btn" @click="openSettings" title="设置">
        ⚙️
      </button>

      <!-- 帮助按钮 -->
      <button class="toolbar-btn" @click="openHelp" title="帮助">
        ❓
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useBlueprintStore } from '@/stores/blueprint'

const blueprintStore = useBlueprintStore()

const activeMenu = ref<'file' | 'edit' | 'view' | null>(null)
const searchQuery = ref('')

// 切换菜单
function toggleMenu(menu: 'file' | 'edit' | 'view') {
  if (activeMenu.value === menu) {
    activeMenu.value = null
  } else {
    activeMenu.value = menu
  }
}

// 关闭所有菜单
function closeAllMenus() {
  activeMenu.value = null
}

// 文件操作
function newBlueprint() {
  closeAllMenus()
  blueprintStore.newBlueprint()
}

function openBlueprint() {
  closeAllMenus()
  // TODO: 实现打开文件
}

function saveBlueprint() {
  closeAllMenus()
  blueprintStore.saveBlueprint()
}

function exportBlueprint() {
  closeAllMenus()
  blueprintStore.exportBlueprint()
}

function exportCode() {
  closeAllMenus()
  blueprintStore.exportCode()
}

// 编辑操作
function undo() {
  closeAllMenus()
  blueprintStore.undo()
}

function redo() {
  closeAllMenus()
  blueprintStore.redo()
}

function copyNodes() {
  closeAllMenus()
  blueprintStore.copySelectedNodes()
}

function pasteNodes() {
  closeAllMenus()
  blueprintStore.pasteNodes()
}

function deleteNodes() {
  closeAllMenus()
  blueprintStore.deleteSelectedNodes()
}

// 视图操作
function centerView() {
  closeAllMenus()
  blueprintStore.centerView()
}

function fitView() {
  closeAllMenus()
  blueprintStore.fitView()
}

function zoomIn() {
  closeAllMenus()
  blueprintStore.zoomIn()
}

function zoomOut() {
  closeAllMenus()
  blueprintStore.zoomOut()
}

function resetZoom() {
  closeAllMenus()
  blueprintStore.resetZoom()
}

// 搜索
function searchNodes() {
  if (searchQuery.value.trim()) {
    blueprintStore.searchNodes(searchQuery.value)
  }
}

// 编译和运行
function compileBlueprint() {
  try {
    const code = blueprintStore.compile()
    console.log('Generated code:\n', code)
    alert('编译成功！请查看控制台查看生成的代码。')
  } catch (error) {
    alert('编译失败：' + (error as Error).message)
    console.error('Compilation error:', error)
  }
}

function runBlueprint() {
  try {
    blueprintStore.run()
    alert('运行成功！请查看控制台输出。')
  } catch (error) {
    alert('运行失败：' + (error as Error).message)
    console.error('Run error:', error)
  }
}

// 其他
function openSettings() {
  closeAllMenus()
  // TODO: 打开设置对话框
}

function openHelp() {
  closeAllMenus()
  // TODO: 打开帮助文档
}

// 点击外部关闭菜单
function handleGlobalClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  const toolbar = target.closest('.main-toolbar')

  if (!toolbar) {
    closeAllMenus()
  }
}

onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
})

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
})
</script>

<style scoped>
.main-toolbar {
  height: 48px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.toolbar-center {
  display: flex;
  align-items: center;
}

.toolbar-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px 0 8px;
}

.logo-icon {
  font-size: 20px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: var(--border-color);
  margin: 0 8px;
}

.toolbar-menu {
  position: relative;
}

.menu-btn {
  padding: 8px 16px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.menu-btn:hover,
.menu-btn.active {
  background: var(--hover-bg);
  color: var(--text-primary);
}

.menu-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  min-width: 180px;
  z-index: 100;
}

.menu-item {
  padding: 8px 16px;
  cursor: pointer;
  transition: background 0.15s;
}

.menu-item:hover {
  background: var(--hover-bg);
}

.menu-divider {
  height: 1px;
  background: var(--border-color);
  margin: 4px 0;
}

.search-box {
  margin: 0 16px;
}

.search-box input {
  width: 240px;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 13px;
  transition: all 0.15s;
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.toolbar-btn:hover {
  background: var(--hover-bg);
  color: var(--text-primary);
}

.compile-btn,
.run-btn {
  padding: 8px 16px;
  font-weight: 500;
}

.compile-btn {
  background: var(--info-bg);
  color: var(--info-color);
}

.compile-btn:hover {
  background: var(--info-bg-hover);
}

.run-btn {
  background: var(--success-bg);
  color: var(--success-color);
}

.run-btn:hover {
  background: var(--success-bg-hover);
}

.btn-icon {
  font-size: 16px;
}

.btn-text {
  font-size: 13px;
}
</style>
