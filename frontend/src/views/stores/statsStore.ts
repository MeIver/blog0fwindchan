import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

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

  const fetchStats = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/stats')
      stats.value = response.data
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

  const incrementViews = async () => {
    try {
      const response = await api.post('/stats/increment-views')
      stats.value.totalVisits = response.data.total_views
    } catch (err) {
      console.error('Failed to increment views:', err)
    }
  }

  return {
    stats,
    loading,
    error,
    fetchStats,
    incrementViews
  }
})
