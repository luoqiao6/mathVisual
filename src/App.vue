<template>
  <div class="app">
    <Toolbar />
    <div class="main-content">
      <GeometryCanvas />
      <PropertyPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import Toolbar from './components/Toolbar.vue'
import GeometryCanvas from './components/GeometryCanvas.vue'
import PropertyPanel from './components/PropertyPanel.vue'
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

#app {
  height: 100%;
  width: 100%;
}

.app {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
</style> 