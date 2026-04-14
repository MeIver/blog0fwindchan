// src/views/stores/friendApplicationStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

export interface FriendApplication {
  id: number
  name: string
  desc: string
  url: string
  avatar: string
  email: string
  message: string
  status: ApplicationStatus
  created_at: string
  processed_at: string | null
  processed_by: string | null
}

export const useFriendApplicationStore = defineStore('friendApplication', () => {
  const applications = ref<FriendApplication[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 提交友链申请（公开接口）
  const submitApplication = async (data: {
    name: string
    url: string
    desc?: string
    avatar?: string
    email?: string
    message?: string
  }) => {
    const response = await api.post('/friend-applications', data)
    return response.data
  }

  // 获取申请列表（管理员）
  const fetchApplications = async (status: ApplicationStatus | 'all' = 'pending') => {
    loading.value = true
    try {
      const response = await api.get('/admin/friend-applications', {
        params: { status }
      })
      applications.value = response.data.applications
    } catch (err: unknown) {
      console.error('Failed to load applications:', err)
      error.value = '加载失败'
    } finally {
      loading.value = false
    }
  }

  // 通过申请
  const approveApplication = async (id: number) => {
    const response = await api.post(`/admin/friend-applications/${id}/approve`)
    const index = applications.value.findIndex(a => a.id === id)
    if (index !== -1) {
      applications.value[index].status = 'approved'
      applications.value[index].processed_at = new Date().toISOString()
    }
    return response.data
  }

  // 拒绝申请
  const rejectApplication = async (id: number) => {
    const response = await api.post(`/admin/friend-applications/${id}/reject`)
    const index = applications.value.findIndex(a => a.id === id)
    if (index !== -1) {
      applications.value[index].status = 'rejected'
      applications.value[index].processed_at = new Date().toISOString()
    }
    return response.data
  }

  // 删除申请
  const deleteApplication = async (id: number) => {
    await api.delete(`/admin/friend-applications/${id}`)
    applications.value = applications.value.filter(a => a.id !== id)
  }

  return {
    applications,
    loading,
    error,
    submitApplication,
    fetchApplications,
    approveApplication,
    rejectApplication,
    deleteApplication
  }
})
