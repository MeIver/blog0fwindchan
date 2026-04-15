// frontend\src\views\stores\tagStore.ts
import { defineStore } from 'pinia'
import type { Tag } from '@/types/tag'

const API_BASE_URL = '/api'

interface TagState {
  tags: Tag[]
  isLoading: boolean
  error: string | null
}

export const useTagStore = defineStore('tag', {
  state: (): TagState => ({
    tags: [],
    isLoading: false,
    error: null,
  }),

  getters: {
    getTagById: (state) => (id: number) => {
      return state.tags.find(tag => tag.id === id)
    },
  },

  actions: {
    /**
     * 获取所有标签
     */
    async fetchTags() {
      // 如果已经加载过，不再重复请求
      if (this.tags.length > 0) {
        return
      }

      this.isLoading = true
      this.error = null
      try {
        const response = await fetch(`${API_BASE_URL}/tags`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        this.tags = data.tags || []
      } catch (error) {
        console.error('💥 加载标签失败:', error)
        this.error = error instanceof Error ? error.message : '未知错误'
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 创建标签（管理员）
     */
    async createTag(name: string, color?: string): Promise<Tag | null> {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/tags`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, color }),
        })
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || '创建标签失败')
        }
        const data = await response.json()
        const newTag = data.tag
        this.tags.push(newTag)
        return newTag
      } catch (error) {
        console.error('💥 创建标签失败:', error)
        return null
      }
    },

    /**
     * 刷新标签列表
     */
    async refreshTags() {
      this.tags = []
      await this.fetchTags()
    },
  },
})
