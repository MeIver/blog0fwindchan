// frontend/src/views/stores/friendRequestStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export interface FriendRequest {
  id: number
  name: string
  url: string
  avatar: string
  desc: string
  email: string
  status: 'pending' | 'approved' | 'rejected'
  message: string | null
  submit_date: string
  process_date: string | null
}

export const useFriendRequestStore = defineStore('friendRequest', () => {
  const requests = ref<FriendRequest[]>([])
  const loading = ref(false)

  const fetchRequests = async () => {
    loading.value = true
    try {
      const response = await api.get('/admin/friend-requests')
      requests.value = response.data.requests
    } catch (err: unknown) {
        console.error('💥 Failed to load friend requests:', err)
        requests.value = []
    } finally {
      loading.value = false
    }
  }

  const submitRequest = async (data: Partial<FriendRequest>) => {
    const response = await api.post('/friend-requests', data)
    return response.data
  }

  const processRequest = async (id: number, action: 'approve' | 'reject', message?: string) => {
    const response = await api.post(`/admin/friend-requests/${id}/process`, { action, message })
    const index = requests.value.findIndex((r) => r.id === id)
    if (index !== -1) {
      requests.value[index] = response.data.request
    }
    return response.data
  }

  return {
    requests,
    loading,
    fetchRequests,
    submitRequest,
    processRequest,
  }
})
