// frontend/src/composables/usePersistentReadingProgress.ts
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useReadingProgressStore } from '@/views/stores/readingProgressStore'
import { useToast } from './useToast'

// --- 配置常量 ---
const SAVE_DEBOUNCE_MS = 2000 // 保存防抖时间
const MIN_PROGRESS_THRESHOLD = 5 // 最小保存进度阈值（百分比）
const MAX_PROGRESS_THRESHOLD = 95 // 最大进度阈值，超过视为已读完

/**
 * 持久化阅读进度 Composable
 * 
 * 功能：
 * - 自动追踪文章阅读进度
 * - 防抖保存到服务器
 * - 支持恢复上次阅读位置
 * - 离线时保存到本地存储
 * 
 * @param articleSlug 文章标识符
 * @param options 配置选项
 */
export function usePersistentReadingProgress(
  articleSlug: string,
  options: {
    /** 是否启用自动保存 */
    autoSave?: boolean
    /** 是否自动恢复上次位置 */
    autoRestore?: boolean
    /** 保存成功回调 */
    onSave?: (progress: number) => void
    /** 恢复成功回调 */
    onRestore?: (scrollPosition: number) => void
  } = {}
) {
  const {
    autoSave = true,
    autoRestore = true,
    onSave,
    onRestore,
  } = options

  const progressStore = useReadingProgressStore()
  const { notify } = useToast()

  // === State ===
  const currentProgress = ref(0)
  const currentScrollPosition = ref(0)
  const isRestored = ref(false)
  const isSaving = ref(false)
  const lastSavedProgress = ref(0)

  // 防抖定时器
  let saveTimeout: ReturnType<typeof setTimeout> | null = null
  let isPageVisible = ref(true)

  // === 核心方法 ===

  /**
   * 计算阅读进度
   */
  const calculateProgress = (): number => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
    
    if (docHeight <= 0) return 0
    
    const progress = (scrollTop / docHeight) * 100
    return Math.min(Math.max(progress, 0), 100)
  }

  /**
   * 保存阅读进度
   */
  const saveProgress = async (force = false): Promise<boolean> => {
    // 检查是否需要保存
    const progressDiff = Math.abs(currentProgress.value - lastSavedProgress.value)
    
    if (!force && progressDiff < MIN_PROGRESS_THRESHOLD) {
      return false
    }

    // 如果进度超过阈值，视为已读完，保存为 100%
    const saveProgressValue = currentProgress.value >= MAX_PROGRESS_THRESHOLD 
      ? 100 
      : currentProgress.value

    isSaving.value = true
    
    try {
      const success = await progressStore.saveProgress(
        articleSlug,
        saveProgressValue,
        currentScrollPosition.value
      )

      if (success) {
        lastSavedProgress.value = saveProgressValue
        onSave?.(saveProgressValue)
        
        // 如果已读完，显示提示
        if (saveProgressValue >= 100) {
          notify({
            message: '恭喜读完这篇文章！٩(ˊᗜˋ*)و',
            type: 'success',
          })
        }
      }

      return success
    } catch (error) {
      console.error('保存阅读进度失败:', error)
      // 离线时保存到本地
      progressStore.saveProgressToLocalStorage(articleSlug, {
        article_slug: articleSlug,
        progress_percentage: saveProgressValue,
        scroll_position: currentScrollPosition.value,
        last_read_at: new Date().toISOString(),
      })
      return false
    } finally {
      isSaving.value = false
    }
  }

  /**
   * 恢复阅读进度
   */
  const restoreProgress = async (): Promise<boolean> => {
    if (isRestored.value) return false

    try {
      // 先尝试从服务器获取
      let progress = await progressStore.fetchProgress(articleSlug)
      
      // 如果服务器没有，尝试从本地存储获取
      if (!progress) {
        const localProgress = progressStore.loadProgressFromLocalStorage()
        progress = localProgress.find(p => p.article_slug === articleSlug) || null
      }

      if (progress && progress.scroll_position > 0) {
        // 延迟恢复，确保页面已渲染
        setTimeout(() => {
          window.scrollTo({
            top: progress!.scroll_position,
            behavior: 'smooth',
          })
          
          currentScrollPosition.value = progress!.scroll_position
          currentProgress.value = progress!.progress_percentage
          lastSavedProgress.value = progress!.progress_percentage
          isRestored.value = true
          
          onRestore?.(progress!.scroll_position)
          
          // 显示恢复提示
          if (progress!.progress_percentage > 0 && progress!.progress_percentage < 100) {
            notify({
              message: `已恢复到上次阅读位置（${Math.round(progress!.progress_percentage)}%）`,
              type: 'info',
              duration: 3000,
            })
          }
        }, 500)

        return true
      }

      return false
    } catch (error) {
      console.error('恢复阅读进度失败:', error)
      return false
    }
  }

  /**
   * 处理滚动事件
   */
  const handleScroll = () => {
    if (!autoSave) return

    currentScrollPosition.value = window.scrollY || document.documentElement.scrollTop
    currentProgress.value = calculateProgress()

    // 防抖保存
    if (saveTimeout) {
      clearTimeout(saveTimeout)
    }

    saveTimeout = setTimeout(() => {
      saveProgress()
    }, SAVE_DEBOUNCE_MS)
  }

  /**
   * 处理页面可见性变化
   */
  const handleVisibilityChange = () => {
    isPageVisible.value = document.visibilityState === 'visible'
    
    if (!isPageVisible.value) {
      // 页面隐藏时立即保存
      if (saveTimeout) {
        clearTimeout(saveTimeout)
        saveTimeout = null
      }
      saveProgress(true)
    }
  }

  /**
   * 处理页面离开
   */
  const handleBeforeUnload = () => {
    saveProgress(true)
  }

  // === 生命周期 ===

  onMounted(() => {
    // 自动恢复进度
    if (autoRestore) {
      restoreProgress()
    }

    // 监听滚动
    if (autoSave) {
      window.addEventListener('scroll', handleScroll, { passive: true })
    }

    // 监听页面可见性
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // 监听页面离开
    window.addEventListener('beforeunload', handleBeforeUnload)
  })

  onUnmounted(() => {
    // 保存最终进度
    saveProgress(true)

    // 清理事件监听
    window.removeEventListener('scroll', handleScroll)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    window.removeEventListener('beforeunload', handleBeforeUnload)

    // 清理定时器
    if (saveTimeout) {
      clearTimeout(saveTimeout)
    }
  })

  // 监听文章变化
  watch(() => articleSlug, (newSlug, oldSlug) => {
    if (newSlug !== oldSlug) {
      // 保存旧文章的进度
      if (oldSlug) {
        saveProgress(true)
      }
      
      // 重置状态
      isRestored.value = false
      currentProgress.value = 0
      currentScrollPosition.value = 0
      lastSavedProgress.value = 0
      
      // 恢复新文章的进度
      if (autoRestore) {
        restoreProgress()
      }
    }
  })

  return {
    // State
    currentProgress,
    currentScrollPosition,
    isRestored,
    isSaving,
    // Methods
    saveProgress,
    restoreProgress,
    calculateProgress,
  }
}
