<template>
  <div class="toolbar">
    <button
      v-for="tool in tools"
      :key="tool.name"
      :class="{ active: currentTool === tool.name }"
      @click="selectTool(tool.name)"
    >
      {{ tool.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGeometryStore } from '../stores/geometry'

const store = useGeometryStore()

const tools = [
  { name: 'select', label: '选择' },
  { name: 'point', label: '点' },
  { name: 'line', label: '线段' }
]

const currentTool = computed(() => store.currentTool)

const selectTool = (toolName: 'point' | 'line' | 'select') => {
  store.setCurrentTool(toolName)
}
</script>

<style scoped>
.toolbar {
  height: 60px;
  min-height: 60px;
  padding: 0 20px;
  border-bottom: 1px solid #ddd;
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: #fff;
}

button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  height: 36px;
}

button:hover {
  background: #f5f5f5;
}

button.active {
  background: #1a73e8;
  color: white;
  border-color: #1a73e8;
}
</style> 