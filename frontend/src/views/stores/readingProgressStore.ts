// frontend/src/views/stores/readingProgressStore.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

// --- 1. 类型定义 ---

export interface ReadingProgress {
  id?: number
  article_slug: string
  progress_percentage: number
  scroll_position: number
  last_read_at: string | null
  device_info?: string
}

export interface ReadingProgressMap {
  [articleSlug: string]: ReadingProgress
}

// --- 2. Store 定义 ---

export const useReadingProgressStore = defineStore('readingProgress', () => {
  // === State ===
  const progressMap = ref<ReadingProgressMap>({})
  const isLoading = ref(false)
  const lastSyncTime = ref<number | null>(null)

  // === Getters ===
  const getProgress = computed(() => {
    return (articleSlug: string): ReadingProgress | undefined => {
      return progressMap.value[articleSlug]
    }
  })

  const getProgressPercentage = computed(() => {
    return (articleSlug: string): number => {
      return progressMap.value[articleSlug]?.progress_percentage || 0
    }
  })

  const getScrollPosition = computed(() => {
    return (articleSlug: string): number => {
      return progressMap.value[articleSlug]?.scroll_position || 0
    }
  })

  const hasProgress = computed(() => {
    return (articleSlug: string): boolean => {
      return !!progressMap.value[articleSlug]
    }
  })

  const recentReadings = computed(() => {
    return Object.values(progressMap.value)
      .sort((a, b) => {
        const timeA = a.last_read_at ? new Date(a.last_read_at).getTime() : 0
        const timeB = b.last_read_at ? new Date(b.last_read_at).getTime() : 0
        return timeB - timeA
      })
      .slice(0, 10)
  })

  // === Actions ===

  /**
   * 从服务器获取指定文章的阅读进度
   */
  async function fetchProgress(articleSlug: string): Promise<ReadingProgress | null> {
    try {
      const response = await axios.get(`/api/reading-progress/${encodeURIComponent(articleSlug)}`)
      if (response.data.exists) {
        const progress = response.data.progress
        progressMap.value[articleSlug] = progress
        return progress
      }
      return null
    } catch (error) {
      console.error('获取阅读进度失败:', error)
      return null
    }
  }

  /**
   * 保存阅读进度到服务器
   */
  async function saveProgress(
    articleSlug: string,
    progressPercentage: number,
    scrollPosition: number
  ): Promise<boolean> {
    try {
      const deviceInfo = getDeviceInfo()
      
      const response = await axios.post('/api/reading-progress', {
        article_slug: articleSlug,
        progress_percentage: Math.round(progressPercentage * 100) / 100,
        scroll_position: Math.round(scrollPosition),
        device_info: deviceInfo,
      })

      if (response.data.progress) {
        progressMap.value[articleSlug] = response.data.progress
        lastSyncTime.value = Date.now()
        return true
      }
      return false
    } catch (error) {
      console.error('保存阅读进度失败:', error)
      return false
    }
  }

  /**
   * 批量保存阅读进度
   */
  async function batchSaveProgress(progressList: ReadingProgress[]): Promise<boolean> {
    try {
      const response = await axios.post('/api/reading-progress/batch', {
        progress_list: progressList.map(p => ({
          ...p,
          device_info: p.device_info || getDeviceInfo(),
        })),
      })

      if (response.status === 200) {
        // 更新本地缓存
        progressList.forEach(progress => {
          progressMap.value[progress.article_slug] = {
            ...progress,
            last_read_at: new Date().toISOString(),
          }
        })
        lastSyncTime.value = Date.now()
        return true
      }
      return false
    } catch (error) {
      console.error('批量保存阅读进度失败:', error)
      return false
    }
  }

  /**
   * 删除阅读进度
   */
  async function deleteProgress(articleSlug: string): Promise<boolean> {
    try {
      await axios.delete(`/api/reading-progress/${encodeURIComponent(articleSlug)}`)
      delete progressMap.value[articleSlug]
      return true
    } catch (error) {
      console.error('删除阅读进度失败:', error)
      return false
    }
  }

  /**
   * 获取所有阅读进度
   */
  async function fetchAllProgress(limit = 50, offset = 0): Promise<ReadingProgress[]> {
    try {
      isLoading.value = true
      const response = await axios.get('/api/reading-progress', {
        params: { limit, offset },
      })

      const progressList: ReadingProgress[] = response.data.progress_list || []
      
      // 更新本地缓存
      progressList.forEach(progress => {
        progressMap.value[progress.article_slug] = progress
      })

      return progressList
    } catch (error) {
      console.error('获取所有阅读进度失败:', error)
      return []
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 同步本地存储的阅读进度到服务器
   */
  async function syncLocalProgress(): Promise<boolean> {
    try {
      const localProgress = loadProgressFromLocalStorage()
      if (localProgress.length === 0) return true

      const success = await batchSaveProgress(localProgress)
      if (success) {
        // 同步成功后清空本地存储
        localStorage.removeItem('blog_reading_progress_local')
      }
      return success
    } catch (error) {
      console.error('同步本地阅读进度失败:', error)
      return false
    }
  }

  /**
   * 保存进度到本地存储（离线时使用）
   */
  function saveProgressToLocalStorage(articleSlug: string, progress: ReadingProgress) {
    try {
      const key = 'blog_reading_progress_local'
      const existing = JSON.parse(localStorage.getItem(key) || '[]')
      
      const index = existing.findIndex((p: ReadingProgress) => p.article_slug === articleSlug)
      if (index >= 0) {
        existing[index] = progress
      } else {
        existing.push(progress)
      }
      
      localStorage.setItem(key, JSON.stringify(existing))
    } catch (error) {
      console.error('保存阅读进度到本地存储失败:', error)
    }
  }

  /**
   * 从本地存储加载阅读进度
   */
  function loadProgressFromLocalStorage(): ReadingProgress[] {
    try {
      const key = 'blog_reading_progress_local'
      return JSON.parse(localStorage.getItem(key) || '[]')
    } catch (error) {
      console.error('从本地存储加载阅读进度失败:', error)
      return []
    }
  }

  /**
   * 清除所有阅读进度
   */
  async function clearAllProgress(): Promise<boolean> {
    try {
      const allProgress = Object.values(progressMap.value)
      for (const progress of allProgress) {
        await deleteProgress(progress.article_slug)
      }
      progressMap.value = {}
      localStorage.removeItem('blog_reading_progress_local')
      return true
    } catch (error) {
      console.error('清除所有阅读进度失败:', error)
      return false
    }
  }

  /**
   * 获取设备信息
   */
  function getDeviceInfo(): string {
    const userAgent = navigator.userAgent
    const platform = navigator.platform
    
    // 简化设备信息
    let device = 'Unknown'
    if (/Mobile|Android|iPhone|iPad|iPod/.test(userAgent)) {
      device = 'Mobile'
    } else if (/Windows/.test(userAgent)) {
      device = 'Windows'
    } else if (/Mac/.test(platform)) {
      device = 'Mac'
    } else if (/Linux/.test(platform)) {
      device = 'Linux'
    }
    
    return device
  }

  return {
    // State
    progressMap,
    isLoading,
    lastSyncTime,
    // Getters
    getProgress,
    getProgressPercentage,
    getScrollPosition,
    hasProgress,
    recentReadings,
    // Actions
    fetchProgress,
    saveProgress,
    batchSaveProgress,
    deleteProgress,
    fetchAllProgress,
    syncLocalProgress,
    saveProgressToLocalStorage,
    loadProgressFromLocalStorage,
    clearAllProgress,
  }
})
