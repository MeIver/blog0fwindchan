// frontend/src/views/stores/homeLayoutStore.ts
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

// --- 1. 类型定义 ---

export type HomeWidgetType = 
  | 'welcome'      // 欢迎语
  | 'heatmap'      // 贡献热力图
  | 'plans'        // 计划看板
  | 'recent'       // 最近文章
  | 'stats'        // 统计数据
  | 'tags'         // 标签云

export interface HomeWidget {
  id: string
  type: HomeWidgetType
  title: string
  enabled: boolean
  order: number
  config?: Record<string, any>
}

export interface HomeLayoutSettings {
  widgets: HomeWidget[]
  columnCount: number // 列数：1 或 2
  gapSize: number    // 间距大小
}

// --- 2. 默认设置常量 ---

const defaultWidgets: HomeWidget[] = [
  {
    id: 'welcome',
    type: 'welcome',
    title: '欢迎语',
    enabled: true,
    order: 0,
  },
  {
    id: 'heatmap',
    type: 'heatmap',
    title: '贡献热力图',
    enabled: true,
    order: 1,
  },
  {
    id: 'plans',
    type: 'plans',
    title: '计划看板',
    enabled: true,
    order: 2,
  },
  {
    id: 'recent',
    type: 'recent',
    title: '最近更新',
    enabled: true,
    order: 3,
  },
  {
    id: 'stats',
    type: 'stats',
    title: '统计数据',
    enabled: false,
    order: 4,
  },
  {
    id: 'tags',
    type: 'tags',
    title: '标签云',
    enabled: false,
    order: 5,
  },
]

const defaultLayoutSettings: HomeLayoutSettings = {
  widgets: [...defaultWidgets],
  columnCount: 2,
  gapSize: 20,
}

const STORAGE_KEY = 'blog_home_layout'

// --- 3. Store 定义 ---

export const useHomeLayoutStore = defineStore('homeLayout', () => {
  // === State ===
  const widgets = ref<HomeWidget[]>([...defaultWidgets])
  const columnCount = ref(defaultLayoutSettings.columnCount)
  const gapSize = ref(defaultLayoutSettings.gapSize)
  const isEditMode = ref(false)
  const draggedWidgetId = ref<string | null>(null)

  // === Getters ===
  const enabledWidgets = computed(() => {
    return widgets.value
      .filter(w => w.enabled)
      .sort((a, b) => a.order - b.order)
  })

  const disabledWidgets = computed(() => {
    return widgets.value.filter(w => !w.enabled)
  })

  const leftColumnWidgets = computed(() => {
    if (columnCount.value === 1) return enabledWidgets.value
    
    return enabledWidgets.value.filter((_, index) => index % 2 === 0)
  })

  const rightColumnWidgets = computed(() => {
    if (columnCount.value === 1) return []
    
    return enabledWidgets.value.filter((_, index) => index % 2 === 1)
  })

  const layoutStyle = computed(() => ({
    '--layout-gap': `${gapSize.value}px`,
  }))

  // === Actions ===

  /**
   * 启用/禁用组件
   */
  function toggleWidget(widgetId: string) {
    const widget = widgets.value.find(w => w.id === widgetId)
    if (widget) {
      widget.enabled = !widget.enabled
      if (widget.enabled) {
        // 重新计算 order
        recalculateOrders()
      }
      saveToLocalStorage()
    }
  }

  /**
   * 移动组件位置
   */
  function moveWidget(widgetId: string, direction: 'up' | 'down') {
    const enabled = enabledWidgets.value
    const index = enabled.findIndex(w => w.id === widgetId)
    
    if (index === -1) return
    
    if (direction === 'up' && index > 0) {
      const temp = enabled[index].order
      enabled[index].order = enabled[index - 1].order
      enabled[index - 1].order = temp
    } else if (direction === 'down' && index < enabled.length - 1) {
      const temp = enabled[index].order
      enabled[index].order = enabled[index + 1].order
      enabled[index + 1].order = temp
    }
    
    saveToLocalStorage()
  }

  /**
   * 拖拽排序
   */
  function reorderWidgets(fromIndex: number, toIndex: number) {
    const enabled = enabledWidgets.value
    if (fromIndex < 0 || fromIndex >= enabled.length) return
    if (toIndex < 0 || toIndex >= enabled.length) return
    
    const movedWidget = enabled[fromIndex]
    const targetWidget = enabled[toIndex]
    
    // 交换 order
    const temp = movedWidget.order
    movedWidget.order = targetWidget.order
    targetWidget.order = temp
    
    saveToLocalStorage()
  }

  /**
   * 设置列数
   */
  function setColumnCount(count: number) {
    columnCount.value = Math.max(1, Math.min(2, count))
    saveToLocalStorage()
  }

  /**
   * 设置间距
   */
  function setGapSize(size: number) {
    gapSize.value = Math.max(10, Math.min(50, size))
    saveToLocalStorage()
  }

  /**
   * 切换编辑模式
   */
  function toggleEditMode() {
    isEditMode.value = !isEditMode.value
  }

  /**
   * 设置编辑模式
   */
  function setEditMode(value: boolean) {
    isEditMode.value = value
  }

  /**
   * 重置为默认布局
   */
  function resetLayout() {
    widgets.value = defaultWidgets.map(w => ({ ...w }))
    columnCount.value = defaultLayoutSettings.columnCount
    gapSize.value = defaultLayoutSettings.gapSize
    saveToLocalStorage()
  }

  /**
   * 重新计算组件顺序
   */
  function recalculateOrders() {
    const enabled = widgets.value.filter(w => w.enabled)
    enabled.forEach((widget, index) => {
      widget.order = index
    })
  }

  /**
   * 持久化到 localStorage
   */
  function saveToLocalStorage() {
    const settings: HomeLayoutSettings = {
      widgets: widgets.value,
      columnCount: columnCount.value,
      gapSize: gapSize.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }

  /**
   * 从 localStorage 加载设置
   */
  function loadSettings() {
    if (typeof window === 'undefined') return

    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed: HomeLayoutSettings = JSON.parse(saved)
        
        // 合并保存的设置和默认组件（处理新增组件的情况）
        const savedWidgetIds = new Set(parsed.widgets.map(w => w.id))
        const defaultWidgetIds = new Set(defaultWidgets.map(w => w.id))
        
        // 添加新组件（在默认中有但保存中没有的）
        const newWidgets = defaultWidgets.filter(w => !savedWidgetIds.has(w.id))
        
        // 移除已删除的组件（在保存中有但默认中没有的）
        const validWidgets = parsed.widgets.filter(w => defaultWidgetIds.has(w.id))
        
        // 合并并重新排序
        widgets.value = [...validWidgets, ...newWidgets].sort((a, b) => a.order - b.order)
        
        columnCount.value = parsed.columnCount ?? defaultLayoutSettings.columnCount
        gapSize.value = parsed.gapSize ?? defaultLayoutSettings.gapSize
      } catch (e) {
        console.error('加载首页布局设置失败，使用默认设置', e)
        resetLayout()
      }
    }
  }

  // 初始化时加载设置
  loadSettings()

  return {
    // State
    widgets,
    columnCount,
    gapSize,
    isEditMode,
    draggedWidgetId,
    // Getters
    enabledWidgets,
    disabledWidgets,
    leftColumnWidgets,
    rightColumnWidgets,
    layoutStyle,
    // Actions
    toggleWidget,
    moveWidget,
    reorderWidgets,
    setColumnCount,
    setGapSize,
    toggleEditMode,
    setEditMode,
    resetLayout,
    loadSettings,
  }
})
