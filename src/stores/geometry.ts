import { defineStore } from 'pinia'

interface Point {
  id: string
  x: number
  y: number
  color: string
}

interface Line {
  id: string
  startPoint: Point
  endPoint: Point
  color: string
  strokeWidth: number
  isDashed: boolean
}

export const useGeometryStore = defineStore('geometry', {
  state: () => ({
    points: [] as Point[],
    lines: [] as Line[],
    selectedElementId: null as string | null,
    currentTool: 'point' as 'point' | 'line' | 'select'
  }),
  
  actions: {
    addPoint(point: Point) {
      this.points.push(point)
    },
    
    addLine(line: Line) {
      this.lines.push(line)
    },
    
    updatePoint(pointId: string, updates: Partial<Point>) {
      const point = this.points.find(p => p.id === pointId)
      if (point) {
        Object.assign(point, updates)
        
        // 更新使用此点的所有线段的端点
        this.lines.forEach(line => {
          if (line.startPoint.id === pointId) {
            line.startPoint = { ...line.startPoint, ...updates }
          }
          if (line.endPoint.id === pointId) {
            line.endPoint = { ...line.endPoint, ...updates }
          }
        })
      }
    },

    updateLine(lineId: string, updates: Partial<Line>) {
      const idx = this.lines.findIndex(l => l.id === lineId)
      if (idx !== -1) {
        const oldLine = this.lines[idx]
        this.lines[idx] = {
          ...oldLine,
          ...updates,
          startPoint: { ...oldLine.startPoint },
          endPoint: { ...oldLine.endPoint }
        }
        this.lines = [...this.lines]
      }
    },
    
    setSelectedElement(elementId: string | null) {
      this.selectedElementId = elementId
    },
    
    setCurrentTool(tool: 'point' | 'line' | 'select') {
      this.currentTool = tool
    }
  }
}) 