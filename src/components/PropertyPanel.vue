<template>
  <div class="property-panel">
    <div v-if="!selectedElement" class="no-selection">
      未选中任何图形
    </div>
    
    <!-- 线段属性编辑 -->
    <div v-else-if="selectedLine" class="line-properties">
      <h3>线段属性</h3>
      
      <div class="property-item">
        <label>颜色</label>
        <input type="color" :value="selectedLine?.color || '#1a73e8'" @input="onLineColorInput" />
      </div>
      
      <div class="property-item">
        <label>线条粗细</label>
        <input 
          type="range" 
          :value="selectedLine?.strokeWidth || 2"
          min="1" 
          max="10" 
          step="0.5"
          @input="onLineStrokeWidthInput"
        />
        <span>{{ selectedLine?.strokeWidth || 2 }}px</span>
      </div>
      
      <div class="property-item">
        <label>虚线</label>
        <input 
          type="checkbox" 
          :checked="selectedLine?.isDashed || false"
          @change="onLineIsDashedChange"
        />
      </div>

      <div class="property-item">
        <label>长度</label>
        <span>{{ lineLength }}px</span>
      </div>
    </div>

    <!-- 点属性编辑 -->
    <div v-else-if="selectedPoint" class="point-properties">
      <h3>点属性</h3>
      
      <div class="property-item">
        <label>颜色</label>
        <input type="color" :value="selectedPoint?.color || '#1a73e8'" @input="onPointColorInput" />
      </div>

      <div class="property-item">
        <label>坐标</label>
        <div class="coordinates">
          <span>X: {{ Math.round(selectedPoint.x) }}</span>
          <span>Y: {{ Math.round(selectedPoint.y) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGeometryStore } from '../stores/geometry'

const store = useGeometryStore()

const selectedElement = computed(() => {
  if (!store.selectedElementId) return null
  return store.points.find(p => p.id === store.selectedElementId) ||
         store.lines.find(l => l.id === store.selectedElementId)
})

const selectedLineIndex = computed(() => store.lines.findIndex(l => l.id === store.selectedElementId))
const selectedLine = computed(() => selectedLineIndex.value !== -1 ? store.lines[selectedLineIndex.value] : null)

const selectedPoint = computed(() => {
  if (!store.selectedElementId) return null
  return store.points.find(p => p.id === store.selectedElementId)
})

const lineLength = computed(() => {
  if (!selectedLine.value) return 0
  const { startPoint, endPoint } = selectedLine.value
  const dx = endPoint.x - startPoint.x
  const dy = endPoint.y - startPoint.y
  return Math.round(Math.sqrt(dx * dx + dy * dy))
})

function onLineColorInput(e: Event) {
  const target = e.target as HTMLInputElement
  if (selectedLine.value && selectedLine.value.color !== target.value) {
    store.updateLine(selectedLine.value.id, {
      color: target.value,
      strokeWidth: selectedLine.value.strokeWidth,
      isDashed: selectedLine.value.isDashed
    })
  }
}
function onLineStrokeWidthInput(e: Event) {
  const target = e.target as HTMLInputElement
  if (selectedLine.value) {
    store.updateLine(selectedLine.value.id, {
      color: selectedLine.value.color,
      strokeWidth: +target.value,
      isDashed: selectedLine.value.isDashed
    })
  }
}
function onLineIsDashedChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (selectedLine.value) {
    store.updateLine(selectedLine.value.id, {
      color: selectedLine.value.color,
      strokeWidth: selectedLine.value.strokeWidth,
      isDashed: target.checked
    })
  }
}

// 点属性编辑
const pointColor = ref('#1a73e8')
watch(selectedPoint, (point) => {
  if (point) {
    pointColor.value = typeof point.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(point.color) ? point.color : '#1a73e8'
  }
}, { immediate: true })

const updatePoint = () => {
  if (!selectedPoint.value) return
  const color = typeof pointColor.value === 'string' && /^#[0-9a-fA-F]{6}$/.test(pointColor.value) ? pointColor.value : '#1a73e8'
  store.updatePoint(selectedPoint.value.id, {
    color
  })
}
function onPointColorInput(e: Event) {
  const target = e.target as HTMLInputElement
  if (selectedPoint.value && selectedPoint.value.color !== target.value) {
    store.updatePoint(selectedPoint.value.id, {
      color: target.value
    })
  }
}
</script>

<style scoped>
.property-panel {
  width: 250px;
  min-width: 250px;
  padding: 20px;
  background: white;
  border-left: 1px solid #ddd;
  overflow-y: auto;
}

.no-selection {
  color: #666;
  text-align: center;
  padding: 20px 0;
}

h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.property-item {
  margin-bottom: 15px;
}

.property-item label {
  display: block;
  margin-bottom: 5px;
  color: #666;
}

.property-item input[type="color"] {
  width: 100%;
  height: 40px;
  padding: 2px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.property-item input[type="range"] {
  width: 100%;
}

.coordinates {
  display: flex;
  gap: 20px;
  color: #666;
}

.coordinates span {
  flex: 1;
}
</style> 