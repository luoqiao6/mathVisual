<template>
  <div class="geometry-canvas" ref="canvasRef">
    <svg
      :width="width"
      :height="height"
      @click="handleCanvasClick"
      @mousemove="handleMouseMove"
    >
      <!-- 网格背景 -->
      <pattern
        id="grid"
        :width="gridSize"
        :height="gridSize"
        patternUnits="userSpaceOnUse"
      >
        <path
          :d="`M ${gridSize} 0 L 0 0 0 ${gridSize}`"
          fill="none"
          stroke="#ddd"
          stroke-width="0.5"
        />
      </pattern>
      <rect width="100%" height="100%" fill="url(#grid)" />

      <!-- 坐标轴 -->
      <line
        x1="0"
        :y1="height / 2"
        :x2="width"
        :y2="height / 2"
        stroke="#999"
        stroke-width="1"
      />
      <line
        :x1="width / 2"
        y1="0"
        :x2="width / 2"
        :y2="height"
        stroke="#999"
        stroke-width="1"
      />

      <!-- 已创建的线段 -->
      <line
        v-for="line in lines"
        :key="line.id"
        :x1="line.startPoint.x"
        :y1="line.startPoint.y"
        :x2="line.endPoint.x"
        :y2="line.endPoint.y"
        :stroke="line.color"
        :stroke-width="line.strokeWidth"
        :stroke-dasharray="line.isDashed ? '5,5' : 'none'"
        :class="{ 'selected': line.id === selectedElementId }"
        @click="selectLine(line)"
        style="pointer-events: all; cursor: pointer;"
      />

      <!-- 临时线段预览 -->
      <line
        v-if="isDrawingLine && startPoint"
        :x1="startPoint.x"
        :y1="startPoint.y"
        :x2="mousePosition.x"
        :y2="mousePosition.y"
        stroke="#1a73e8"
        stroke-width="2"
        stroke-dasharray="5,5"
      />

      <!-- 点 -->
      <circle
        v-for="point in points"
        :key="point.id"
        :cx="point.x"
        :cy="point.y"
        :r="5"
        :fill="point.color"
        @mousedown="startDragging(point)"
        @mouseup="stopDragging"
        :class="{ 'selected': point.id === selectedElementId }"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useGeometryStore } from '../stores/geometry'
import { v4 as uuidv4 } from 'uuid'
import { useElementSize } from '@vueuse/core'

const store = useGeometryStore()
const canvasRef = ref<HTMLDivElement>()
const { width, height } = useElementSize(canvasRef)

const gridSize = 20
const isDragging = ref(false)
const draggedPoint = ref(null)

// 线段绘制相关
const isDrawingLine = ref(false)
const startPoint = ref(null)
const mousePosition = ref({ x: 0, y: 0 })

const points = computed(() => store.points)
const lines = computed(() => store.lines)
const selectedElementId = computed(() => store.selectedElementId)

// 处理画布点击
const handleCanvasClick = (event: MouseEvent) => {
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return

  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  if (store.currentTool === 'point') {
    store.addPoint({
      id: uuidv4(),
      x,
      y,
      color: '#1a73e8'
    })
  } else if (store.currentTool === 'line') {
    if (!isDrawingLine.value) {
      // 开始画线，创建起点
      const newPoint = {
        id: uuidv4(),
        x,
        y,
        color: '#1a73e8'
      }
      store.addPoint(newPoint)
      startPoint.value = newPoint
      isDrawingLine.value = true
    } else {
      // 结束画线，创建终点和线段
      const endPoint = {
        id: uuidv4(),
        x,
        y,
        color: '#1a73e8'
      }
      store.addPoint(endPoint)
      
      store.addLine({
        id: uuidv4(),
        startPoint: startPoint.value,
        endPoint,
        color: '#1a73e8',
        strokeWidth: 2,
        isDashed: false
      })

      // 重置线段绘制状态
      isDrawingLine.value = false
      startPoint.value = null
    }
  }
}

// 处理鼠标移动
const handleMouseMove = (event: MouseEvent) => {
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return

  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  // 更新鼠标位置（用于线段预览）
  mousePosition.value = { x, y }

  // 处理点的拖拽
  if (isDragging.value && draggedPoint.value) {
    store.updatePoint(draggedPoint.value.id, { x, y })
  }
}

// 拖拽相关
const startDragging = (point: any) => {
  if (store.currentTool === 'select') {
    isDragging.value = true
    draggedPoint.value = point
    store.setSelectedElement(point.id)
  }
}

const stopDragging = () => {
  isDragging.value = false
  draggedPoint.value = null
}

// 选择线段
const selectLine = (line: any) => {
  if (store.currentTool === 'select') {
    store.setSelectedElement(line.id)
  }
}

// 清理
onMounted(() => {
  window.addEventListener('mouseup', stopDragging)
})

onUnmounted(() => {
  window.removeEventListener('mouseup', stopDragging)
})
</script>

<style scoped>
.geometry-canvas {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 1px solid #ddd;
  overflow: hidden;
  background-color: #fff;
  position: relative;
}

.geometry-canvas svg {
  width: 100%;
  height: 100%;
}

circle {
  cursor: move;
  transition: r 0.2s;
}

circle:hover {
  r: 7;
}

circle.selected {
  stroke: #1a73e8;
  stroke-width: 2;
}

line {
  pointer-events: none;
}

line.selected {
  stroke: #1a73e8;
  stroke-width: 3;
}

/* 可选择的线段 */
line[style*="pointer-events: all"] {
  pointer-events: stroke;
  stroke-linecap: round;
}
</style> 