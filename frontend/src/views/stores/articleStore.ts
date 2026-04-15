// frontend\src\views\stores\articleStore.ts
import { defineStore } from 'pinia'
import api from '@/api'
import type { Tag, ArticleStats } from '@/types/article'

// --- 数据接口定义 (与后端返回结构对齐) ---
export interface ArticleSummary {
  id: string // 后端的 slug
  uid: string // 后端的 uid
  title: string
  date: string
  tags?: Tag[]
  stats?: ArticleStats
}

export interface ArticleDetail extends ArticleSummary {
  content: string // Markdown 内容
  has_liked?: boolean
}

interface ArticleState {
  articles: {
    [key: string]: ArticleSummary[]
  }
  currentArticle: ArticleDetail | null
  allTags: Tag[]
  relatedArticles: ArticleSummary[]
  isLoading: boolean
  error: string | null
}

const API_BASE_URL = '/api'

export const useArticleStore = defineStore('article', {
  state: (): ArticleState => ({
    articles: {
      frontend: [],
      topics: [],
      novels: [],
      tools: [],
    },
    currentArticle: null,
    allTags: [],
    relatedArticles: [],
    isLoading: false,
    error: null,
  }),

  getters: {
    getArticleList: (state) => (category: string) => {
      return state.articles[category] || []
    },
  },

  actions: {
    async fetchArticleIndex() {
      if (Object.keys(this.articles).length > 0 && this.articles.frontend.length > 0) {
        return
      }

      this.isLoading = true
      this.error = null
      try {
        console.log('📡 Fetching article index from API...')
        const response = await fetch(`${API_BASE_URL}/articles/index`)
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
        const data = await response.json()

        if (typeof data !== 'object' || data === null) {
          throw new Error('API return invalid format')
        }

        const {
          frontend = [],
          topics = [],
          novels = [],
          tools = [],
          ...otherCategories
        } = data

        this.articles = {
          frontend,
          topics,
          novels,
          tools,
          ...otherCategories,
        }
        console.log('✅ Article index fetched successfully.')
      } catch (error) {
        console.error('💥 加载文章索引失败:', error)
        this.error = error instanceof Error ? error.message : '未知错误'
      } finally {
        this.isLoading = false
      }
    },

    async fetchArticle(category: string, id: string) {
      if (this.currentArticle && this.currentArticle.id === id) {
        return
      }

      this.isLoading = true
      this.currentArticle = null
      this.error = null

      try {
        console.log(`📡 Fetching article: ${category}/${id}...`)
        const url = `${API_BASE_URL}/article/${category}/${id}`
        const response = await fetch(url)

        if (!response.ok) {
          if (response.status === 404) throw new Error('文章不存在 (404)')
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const articleData: ArticleDetail = await response.json()
        this.currentArticle = articleData
        console.log(`✅ Article '${id}' loaded successfully.`)
      } catch (error) {
        console.error(`💥 加载文章内容失败 [${category}/${id}]:`, error)
        this.error = error instanceof Error ? error.message : '未知错误'
      } finally {
        this.isLoading = false
      }
    },

    async incrementViewCount(articleSlug: string) {
      try {
        await api.post(`/article/${articleSlug}/view`)
      } catch (error) {
        console.error('记录阅读量失败:', error)
      }
    },

    async toggleLike(articleSlug: string) {
      try {
        const response = await api.post(`/article/${articleSlug}/like`)
        if (this.currentArticle && this.currentArticle.id === articleSlug) {
          this.currentArticle.has_liked = response.data.liked
          if (this.currentArticle.stats) {
            this.currentArticle.stats.like_count = response.data.like_count
          }
        }
        return response.data
      } catch (error) {
        console.error('点赞失败:', error)
        throw error
      }
    },

    async fetchAllTags() {
      try {
        const response = await api.get('/tags')
        this.allTags = response.data.tags
        return response.data.tags
      } catch (error) {
        console.error('获取标签列表失败:', error)
        throw error
      }
    },

    async fetchRelatedArticles(articleSlug: string) {
      try {
        const response = await api.get(`/article/${articleSlug}/related`)
        this.relatedArticles = response.data.articles
        return response.data.articles
      } catch (error) {
        console.error('获取相关文章失败:', error)
        throw error
      }
    },

    async saveTag(tagData: Partial<Tag>) {
      try {
        const response = await api.post('/tags', tagData)
        await this.fetchAllTags()
        return response.data.tag
      } catch (error) {
        console.error('保存标签失败:', error)
        throw error
      }
    },

    async deleteTag(tagId: number) {
      try {
        await api.delete(`/tags/${tagId}`)
        await this.fetchAllTags()
      } catch (error) {
        console.error('删除标签失败:', error)
        throw error
      }
    },
  },
})
