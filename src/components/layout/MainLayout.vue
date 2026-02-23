<template>
  <div class="main-layout">
    <!-- 工具栏 -->
    <MainToolbar />

    <div class="layout-body">
      <!-- 左侧面板 -->
      <LeftPanel />

      <!-- 画布区域 -->
      <div class="canvas-area">
        <BlueprintCanvas />
      </div>

      <!-- 右侧面板(浮动) -->
      <RightPanel />
    </div>

    <!-- 状态栏 -->
    <StatusBar />
  </div>
</template>

<script setup lang="ts">
import MainToolbar from './MainToolbar.vue'
import LeftPanel from './LeftPanel.vue'
import RightPanel from './RightPanel.vue'
import BlueprintCanvas from '../canvas/BlueprintCanvas.vue'
import StatusBar from './StatusBar.vue'
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.layout-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.canvas-area {
  flex: 1;
  position: relative;
  overflow: hidden;
}
</style>
