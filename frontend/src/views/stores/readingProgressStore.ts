import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ReadingProgress {
  articleId: string
  scrollPosition: number
  progress: number
  lastReadTime: number
  readCount: number
}

const STORAGE_KEY = 'blog_reading_progress'
const MAX_RECORDS = 100

export const useReadingProgressStore = defineStore('readingProgress', () => {
  const progressMap = ref<Map<string, ReadingProgress>>(new Map())

  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as ReadingProgress[]
        const map = new Map<string, ReadingProgress>()
        parsed.forEach((item) => {
          map.set(item.articleId, item)
        })
        progressMap.value = map
      }
    } catch (e) {
      console.error('Failed to load reading progress:', e)
    }
  }

  const saveToStorage = () => {
    try {
      const records = Array.from(progressMap.value.values())
        .sort((a, b) => b.lastReadTime - a.lastReadTime)
        .slice(0, MAX_RECORDS)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    } catch (e) {
      console.error('Failed to save reading progress:', e)
    }
  }

  const getProgress = (articleId: string): ReadingProgress | undefined => {
    return progressMap.value.get(articleId)
  }

  const updateProgress = (
    articleId: string,
    scrollPosition: number,
    progress: number,
  ) => {
    const existing = progressMap.value.get(articleId)
    const now = Date.now()

    const record: ReadingProgress = {
      articleId,
      scrollPosition,
      progress: Math.min(100, Math.max(0, progress)),
      lastReadTime: now,
      readCount: existing ? existing.readCount + 1 : 1,
    }

    progressMap.value.set(articleId, record)
    saveToStorage()
  }

  const clearProgress = (articleId: string) => {
    progressMap.value.delete(articleId)
    saveToStorage()
  }

  const clearAllProgress = () => {
    progressMap.value.clear()
    localStorage.removeItem(STORAGE_KEY)
  }

  const getRecentArticles = (limit: number = 10): ReadingProgress[] => {
    return Array.from(progressMap.value.values())
      .sort((a, b) => b.lastReadTime - a.lastReadTime)
      .slice(0, limit)
  }

  const getUnfinishedArticles = (): ReadingProgress[] => {
    return Array.from(progressMap.value.values())
      .filter((p) => p.progress < 95)
      .sort((a, b) => b.lastReadTime - a.lastReadTime)
  }

  const init = () => {
    loadFromStorage()
  }

  return {
    progressMap,
    getProgress,
    updateProgress,
    clearProgress,
    clearAllProgress,
    getRecentArticles,
    getUnfinishedArticles,
    init,
  }
})
