// frontend/src/views/stores/announcementStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export interface Announcement {
  id: number
  content: string
  priority: number
  active: boolean
  create_date: string
  expire_date: string | null
}

export const useAnnouncementStore = defineStore('announcement', () => {
  const announcements = ref<Announcement[]>([])
  const adminAnnouncements = ref<Announcement[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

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

  const fetchAllAnnouncements = async () => {
    loading.value = true
    try {
      const response = await api.get('/admin/announcements')
      adminAnnouncements.value = response.data.announcements
    } catch (err: unknown) {
      console.error('💥 Failed to load admin announcements:', err)
      adminAnnouncements.value = []
    } finally {
      loading.value = false
    }
  }

  const addAnnouncement = async (data: Partial<Announcement>) => {
    const response = await api.post('/admin/announcements', data)
    adminAnnouncements.value.unshift(response.data.announcement)
    loaded.value = false
  }

  const updateAnnouncement = async (id: number, data: Partial<Announcement>) => {
    const response = await api.put(`/admin/announcements/${id}`, data)
    const index = adminAnnouncements.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      adminAnnouncements.value[index] = response.data.announcement
    }
    loaded.value = false
  }

  const deleteAnnouncement = async (id: number) => {
    await api.delete(`/admin/announcements/${id}`)
    adminAnnouncements.value = adminAnnouncements.value.filter((a) => a.id !== id)
    loaded.value = false
  }

  return {
    announcements,
    adminAnnouncements,
    loading,
    error,
    fetchAnnouncements,
    fetchAllAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  }
})
