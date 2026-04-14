// src/views/stores/announcementStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

/**
 * 公告类型
 */
export type AnnouncementType = 'info' | 'warning' | 'success' | 'error'

/**
 * 公告数据接口
 */
export interface Announcement {
  id: number
  content: string
  type: AnnouncementType
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export const useAnnouncementStore = defineStore('announcement', () => {
  const announcements = ref<Announcement[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

  /**
   * 获取公告列表（公开接口）
   */
  const fetchAnnouncements = async () => {
    if (loaded.value) return
    loading.value = true
    try {
      const response = await api.get('/announcements')
      announcements.value = response.data.announcements
      loaded.value = true
    } catch (err: unknown) {
      console.error('💥 Failed to load announcements:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load announcements'
      }
      announcements.value = []
      loaded.value = false
    } finally {
      loading.value = false
    }
  }

  /**
   * 强制刷新公告列表
   */
  const refreshAnnouncements = async () => {
    loaded.value = false
    await fetchAnnouncements()
  }

  /**
   * 添加公告（需要管理员权限）
   */
  const addAnnouncement = async (data: Partial<Announcement>) => {
    const response = await api.post('/admin/announcements', data)
    announcements.value.push(response.data)
    return response.data
  }

  /**
   * 更新公告（需要管理员权限）
   */
  const updateAnnouncement = async (id: number, data: Partial<Announcement>) => {
    const response = await api.put(`/admin/announcements/${id}`, data)
    const index = announcements.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      announcements.value[index] = response.data
    }
    return response.data
  }

  /**
   * 删除公告（需要管理员权限）
   */
  const deleteAnnouncement = async (id: number) => {
    await api.delete(`/admin/announcements/${id}`)
    announcements.value = announcements.value.filter((a) => a.id !== id)
  }

  /**
   * 批量更新公告排序（需要管理员权限）
   */
  const reorderAnnouncements = async (items: { id: number; sort_order: number }[]) => {
    await api.put('/admin/announcements/reorder', items)
    // 更新本地排序
    for (const item of items) {
      const announcement = announcements.value.find((a) => a.id === item.id)
      if (announcement) {
        announcement.sort_order = item.sort_order
      }
    }
    // 重新排序
    announcements.value.sort((a, b) => a.sort_order - b.sort_order)
  }

  return {
    announcements,
    loading,
    error,
    fetchAnnouncements,
    refreshAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    reorderAnnouncements,
  }
})
