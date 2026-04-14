// frontend/src/views/stores/momentStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export interface Moment {
  id: number
  content: string
  images: string[]
  mood: string | null
  create_date: string
  likes: number
}

export const useMomentStore = defineStore('moment', () => {
  const moments = ref<Moment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loaded = ref(false)

  const fetchMoments = async () => {
    if (loaded.value) return
    loading.value = true
    try {
      const response = await api.get('/moments')
      moments.value = response.data.moments
      loaded.value = true
    } catch (err: unknown) {
      console.error('💥 Failed to load moments:', err)
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'Failed to load moments'
      }
      moments.value = []
      loaded.value = false
    } finally {
      loading.value = false
    }
  }

  const addMoment = async (data: Partial<Moment>) => {
    const response = await api.post('/admin/moments', data)
    moments.value.unshift(response.data.moment)
  }

  const deleteMoment = async (id: number) => {
    await api.delete(`/admin/moments/${id}`)
    moments.value = moments.value.filter((m) => m.id !== id)
  }

  const likeMoment = async (id: number) => {
    const response = await api.post(`/moments/${id}/like`)
    const moment = moments.value.find((m) => m.id === id)
    if (moment) {
      moment.likes = response.data.likes
    }
  }

  return {
    moments,
    loading,
    error,
    fetchMoments,
    addMoment,
    deleteMoment,
    likeMoment,
  }
})
