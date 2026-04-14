// frontend\src\views\stores\statsStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

/**
 * 统计数据接口
 */
export interface SiteStats {
  articleCount: number
  commentCount: number
  totalVisits: number
}

export const useStatsStore = defineStore('stats', () => {
  const stats = ref<SiteStats>({
    articleCount: 0,
    commentCount: 0,
    totalVisits: 0
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取统计数据
  const fetchStats = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/stats')
      console.log('📊 Stats API response:', response.data)
      // 确保数据格式正确
      const data = response.data
      stats.value = {
        articleCount: data.articleCount || 0,
        commentCount: data.commentCount || 0,
        totalVisits: data.totalVisits || 0
      }
      console.log('📊 Stats updated:', stats.value)
    } catch (err: unknown) {
      console.error('💥 Failed to load stats:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load stats'
      }
    } finally {
      loading.value = false
    }
  }

  // 记录访问
  const recordVisit = async () => {
    try {
      await api.post('/visit')
    } catch (err) {
      console.error('💥 Failed to record visit:', err)
    }
  }

  return {
    stats,
    loading,
    error,
    fetchStats,
    recordVisit
  }
})
