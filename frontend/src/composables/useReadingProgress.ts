// frontend/src/composables/useReadingProgress.ts
import { ref, nextTick } from 'vue'
import { useToast } from './useToast'

// --- 类型定义 ---
export interface ReadingProgressRecord {
  articleId: string
  progress: number // 0-100
  scrollY: number
  timestamp: number
  title?: string
}

// --- 常量 ---
const STORAGE_KEY = 'blog_reading_progress'
const MAX_RECORDS = 50
const PROMPT_THRESHOLD = 10 // 进度 >10% 才提示继续阅读

// --- 单例状态区（全局共享） ---
const globalProgress = ref(0)
const isTypingMode = ref(false)
const showProgress = ref(false)
const hasRestored = ref(false)

// 记录当前已经解锁（打字机打出来）的标题 ID 集合
// 使用 Set 可以保证 ID 不重复，且 has() 查找效率比 Array 更高哦！
const unlockedHeadingIds = ref<Set<string>>(new Set())

export function useReadingProgress() {
  const { confirm, notify } = useToast()

  // --- 持久化工具方法 ---
  const getAllProgressRecords = (): ReadingProgressRecord[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  }

  const saveProgressRecords = (records: ReadingProgressRecord[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)))
    } catch (e) {
      console.warn('保存阅读进度失败:', e)
    }
  }

  /**
   * 保存单篇文章的阅读进度
   */
  const saveReadingProgress = (articleId: string, title?: string) => {
    if (!articleId || globalProgress.value < 1) return

    const records = getAllProgressRecords()
    const existingIndex = records.findIndex((r) => r.articleId === articleId)

    const record: ReadingProgressRecord = {
      articleId,
      progress: Math.round(globalProgress.value * 10) / 10,
      scrollY: window.scrollY,
      timestamp: Date.now(),
      title,
    }

    if (existingIndex >= 0) {
      records[existingIndex] = record
    } else {
      records.unshift(record)
    }

    saveProgressRecords(records)
  }

  /**
   * 获取单篇文章的阅读进度
   */
  const getReadingProgress = (articleId: string): ReadingProgressRecord | null => {
    const records = getAllProgressRecords()
    return records.find((r) => r.articleId === articleId) || null
  }

  /**
   * 恢复阅读位置
   */
  const restoreReadingPosition = async (articleId: string, title?: string): Promise<boolean> => {
    const record = getReadingProgress(articleId)
    hasRestored.value = false

    if (!record || record.progress < PROMPT_THRESHOLD) {
      return false
    }

    const shouldRestore = await confirm(
      `上次看到了 ${Math.round(record.progress)}%，要跳转到上次的位置继续阅读吗？`,
      title ? `继续阅读「${title}」` : '继续阅读',
    )

    if (shouldRestore) {
      await nextTick()
      // 等待 DOM 渲染完成
      setTimeout(() => {
        window.scrollTo({
          top: record.scrollY,
          behavior: 'smooth',
        })
        globalProgress.value = record.progress
        hasRestored.value = true
        notify({
          message: `已定位到上次阅读位置 🔖`,
          type: 'success',
          duration: 2000,
        })
      }, 300)
      return true
    }

    return false
  }

  /**
   * 清除单篇文章的阅读进度
   */
  const clearReadingProgress = (articleId: string) => {
    const records = getAllProgressRecords()
    const filtered = records.filter((r) => r.articleId !== articleId)
    saveProgressRecords(filtered)
  }

  /**
   * 清除所有阅读进度
   */
  const clearAllReadingProgress = () => {
    localStorage.removeItem(STORAGE_KEY)
  }

  // --- 原有状态操作方法 ---

  /**
   * 解锁单个标题 (打字机逐帧显影时调用)
   * @param id 标题的 DOM ID
   */
  const unlockHeading = (id: string) => {
    if (!id) return
    // ref 会自动将 Set 包装为响应式对象，直接 add 就能触发视图更新啦！
    unlockedHeadingIds.value.add(id)
  }

  /**
   * 一键解锁所有标题 (打字机被跳过，或全量展示时调用)
   * @param ids 所有标题 ID 的数组
   */
  const unlockAllHeadings = (ids: string[]) => {
    unlockedHeadingIds.value = new Set(ids)
  }

  /**
   * 清空所有已解锁的标题 (切换文章或重新打字时调用)
   */
  const resetUnlockedHeadings = () => {
    unlockedHeadingIds.value.clear()
  }

  return {
    // 原有状态
    globalProgress,
    isTypingMode,
    showProgress,
    hasRestored,
    unlockedHeadingIds,

    // 原有方法
    unlockHeading,
    unlockAllHeadings,
    resetUnlockedHeadings,

    // 新增持久化方法
    saveReadingProgress,
    getReadingProgress,
    restoreReadingPosition,
    clearReadingProgress,
    clearAllReadingProgress,
    getAllProgressRecords,
  }
}
