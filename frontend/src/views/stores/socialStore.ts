import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'
import type { Announcement, Moment, FriendLinkRequest } from '@/types/social'

export const useAnnouncementStore = defineStore('announcement', () => {
  const announcements = ref<Announcement[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

  const fetchAnnouncements = async (admin: boolean = false) => {
    if (!admin && loaded.value) return
    loading.value = true
    try {
      const url = admin ? '/admin/announcements' : '/announcements'
      const response = await api.get(url)
      announcements.value = response.data.announcements
      if (!admin) loaded.value = true
    } catch (err: unknown) {
      console.error('Failed to load announcements:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load announcements'
      }
    } finally {
      loading.value = false
    }
  }

  const addAnnouncement = async (data: Partial<Announcement>) => {
    const response = await api.post('/admin/announcements', data)
    announcements.value.push(response.data.announcement)
    return response.data.announcement
  }

  const updateAnnouncement = async (id: number, data: Partial<Announcement>) => {
    const response = await api.put(`/admin/announcements/${id}`, data)
    const index = announcements.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      announcements.value[index] = response.data.announcement
    }
    return response.data.announcement
  }

  const deleteAnnouncement = async (id: number) => {
    await api.delete(`/admin/announcements/${id}`)
    announcements.value = announcements.value.filter((a) => a.id !== id)
  }

  return {
    announcements,
    loading,
    error,
    fetchAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  }
})

export const useMomentStore = defineStore('moment', () => {
  const moments = ref<Moment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

  const fetchMoments = async (admin: boolean = false) => {
    if (!admin && loaded.value) return
    loading.value = true
    try {
      const url = admin ? '/admin/moments' : '/moments'
      const response = await api.get(url)
      moments.value = response.data.moments
      if (!admin) loaded.value = true
    } catch (err: unknown) {
      console.error('Failed to load moments:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load moments'
      }
    } finally {
      loading.value = false
    }
  }

  const addMoment = async (data: Partial<Moment>) => {
    const response = await api.post('/admin/moments', data)
    moments.value.unshift(response.data.moment)
    return response.data.moment
  }

  const updateMoment = async (id: number, data: Partial<Moment>) => {
    const response = await api.put(`/admin/moments/${id}`, data)
    const index = moments.value.findIndex((m) => m.id === id)
    if (index !== -1) {
      moments.value[index] = response.data.moment
    }
    return response.data.moment
  }

  const deleteMoment = async (id: number) => {
    await api.delete(`/admin/moments/${id}`)
    moments.value = moments.value.filter((m) => m.id !== id)
  }

  return {
    moments,
    loading,
    error,
    fetchMoments,
    addMoment,
    updateMoment,
    deleteMoment,
  }
})

export const useFriendRequestStore = defineStore('friendRequest', () => {
  const requests = ref<FriendLinkRequest[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchRequests = async () => {
    loading.value = true
    try {
      const response = await api.get('/admin/friend-requests')
      requests.value = response.data.requests
    } catch (err: unknown) {
      console.error('Failed to load friend requests:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load friend requests'
      }
    } finally {
      loading.value = false
    }
  }

  const approveRequest = async (id: number) => {
    const response = await api.post(`/admin/friend-requests/${id}/approve`)
    const index = requests.value.findIndex((r) => r.id === id)
    if (index !== -1) {
      requests.value[index].status = 'approved'
      requests.value[index].reviewed_at = new Date().toISOString()
    }
    return response.data.friend
  }

  const rejectRequest = async (id: number, note?: string) => {
    await api.post(`/admin/friend-requests/${id}/reject`, { note })
    const index = requests.value.findIndex((r) => r.id === id)
    if (index !== -1) {
      requests.value[index].status = 'rejected'
      requests.value[index].reviewed_at = new Date().toISOString()
      requests.value[index].note = note || ''
    }
  }

  const deleteRequest = async (id: number) => {
    await api.delete(`/admin/friend-requests/${id}`)
    requests.value = requests.value.filter((r) => r.id !== id)
  }

  const submitRequest = async (data: { name: string; url: string; avatar?: string; desc?: string; email?: string }) => {
    const response = await api.post('/friend-request', data)
    return response.data
  }

  return {
    requests,
    loading,
    error,
    fetchRequests,
    approveRequest,
    rejectRequest,
    deleteRequest,
    submitRequest,
  }
})
