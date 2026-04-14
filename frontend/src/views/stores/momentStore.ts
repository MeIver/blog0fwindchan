// src/views/stores/momentStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

/**
 * 分页信息接口
 */
export interface Pagination {
  page: number
  per_page: number
  total: number
  pages: number
  has_next: boolean
  has_prev: boolean
}

/**
 * 说说数据接口
 */
export interface Moment {
  id: number
  content: string
  images: string[]
  tags: string[]
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export const useMomentStore = defineStore('moment', () => {
  const moments = ref<Moment[]>([])
  const pagination = ref<Pagination>({
    page: 1,
    per_page: 10,
    total: 0,
    pages: 0,
    has_next: false,
    has_prev: false,
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  /**
   * 获取说说列表（支持分页）
   */
  const fetchMoments = async (page: number = 1, perPage: number = 10) => {
    loading.value = true
    try {
      const response = await api.get('/moments', {
        params: { page, per_page: perPage },
      })
      moments.value = response.data.moments
      pagination.value = response.data.pagination
    } catch (err: unknown) {
      console.error('💥 Failed to load moments:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load moments'
      }
      moments.value = []
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载更多说说（下一页）
   */
  const loadMoreMoments = async (perPage: number = 10) => {
    if (!pagination.value.has_next || loading.value) return

    loading.value = true
    try {
      const nextPage = pagination.value.page + 1
      const response = await api.get('/moments', {
        params: { page: nextPage, per_page: perPage },
      })
      moments.value.push(...response.data.moments)
      pagination.value = response.data.pagination
    } catch (err: unknown) {
      console.error('💥 Failed to load more moments:', err)
      if (err instanceof Error) {
        error.value = err.message
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * 添加说说（需要管理员权限）
   */
  const addMoment = async (data: Partial<Moment>) => {
    const response = await api.post('/admin/moments', data)
    // 新说说插入到列表开头
    moments.value.unshift(response.data)
    pagination.value.total += 1
    return response.data
  }

  /**
   * 更新说说（需要管理员权限）
   */
  const updateMoment = async (id: number, data: Partial<Moment>) => {
    const response = await api.put(`/admin/moments/${id}`, data)
    const index = moments.value.findIndex((m) => m.id === id)
    if (index !== -1) {
      moments.value[index] = response.data
    }
    return response.data
  }

  /**
   * 删除说说（需要管理员权限）
   */
  const deleteMoment = async (id: number) => {
    await api.delete(`/admin/moments/${id}`)
    moments.value = moments.value.filter((m) => m.id !== id)
    pagination.value.total -= 1
  }

  /**
   * 切换置顶状态（需要管理员权限）
   */
  const togglePinMoment = async (id: number) => {
    const response = await api.put(`/admin/moments/${id}/pin`)
    const index = moments.value.findIndex((m) => m.id === id)
    if (index !== -1) {
      moments.value[index] = response.data
      // 重新排序：置顶在前
      moments.value.sort((a, b) => {
        if (a.is_pinned === b.is_pinned) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        }
        return a.is_pinned ? -1 : 1
      })
    }
    return response.data
  }

  return {
    moments,
    pagination,
    loading,
    error,
    fetchMoments,
    loadMoreMoments,
    addMoment,
    updateMoment,
    deleteMoment,
    togglePinMoment,
  }
})
