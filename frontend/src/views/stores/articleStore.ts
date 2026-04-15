// frontend\src\views\stores\articleStore.ts
import { defineStore } from 'pinia'
import type { Tag, RelatedArticle } from '@/types/article'

// --- 数据接口定义 (与后端返回结构对齐) ---
export interface ArticleSummary {
  id: string // 后端的 slug
  uid: string // 后端的 uid
  title: string
  date: string
  view_count: number
  like_count: number
  tags: Tag[]
}

export interface ArticleDetail extends ArticleSummary {
  content: string // Markdown 内容
  category_slug?: string
}

interface ArticleState {
  // 存储各分类下的文章列表 (摘要信息)
  articles: {
    [key: string]: ArticleSummary[]
  }
  // 存储当前正在阅读的文章详情 (包含完整内容)
  currentArticle: ArticleDetail | null
  // 相关文章列表
  relatedArticles: RelatedArticle[]
  // 当前用户是否已点赞
  hasLiked: boolean
  // 所有标签列表
  allTags: Tag[]
  isLoading: boolean
  error: string | null
}

// --- API 基地址 (本地开发调试用) ---
// 直接使用相对路径，Vite 代理会自动处理
const API_BASE_URL = '/api'

// 生成用户唯一标识（基于浏览器指纹）
const generateUserHash = (): string => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.textBaseline = 'top'
    ctx.font = '14px Arial'
    ctx.fillText('fingerprint', 2, 2)
  }
  const canvasData = canvas.toDataURL()
  
  const userAgent = navigator.userAgent
  const language = navigator.language
  const screenRes = `${screen.width}x${screen.height}`
  
  const fingerprint = `${userAgent}|${language}|${screenRes}|${canvasData.slice(0, 100)}`
  
  let hash = 0
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  return Math.abs(hash).toString(16).padStart(8, '0')
}

const getUserHash = (): string => {
  const stored = localStorage.getItem('user_hash')
  if (stored) return stored
  
  const newHash = generateUserHash()
  localStorage.setItem('user_hash', newHash)
  return newHash
}

export const useArticleStore = defineStore('article', {
  state: (): ArticleState => ({
    articles: {
      // 预先定义一些键以符合类型，虽然下面的 fetch 会动态填充
      frontend: [],
      topics: [],
      novels: [],
      tools: [],
    },
    currentArticle: null,
    relatedArticles: [],
    hasLiked: false,
    allTags: [],
    isLoading: false,
    error: null,
  }),

  getters: {
    // 修改为通用的 getter，不限制 key 为特定类型
    getArticleList: (state) => (category: string) => {
      return state.articles[category] || []
    },
  },

  actions: {
    /**
     * 1. 获取文章列表索引 (替换原来的 fetchArticleIndex)
     * 请求后端的 /api/articles/index 接口
     */
    async fetchArticleIndex() {
      // 如果数据已经加载过，就不要重复请求 (简单的缓存策略)
      // 你可以根据需要去掉这行判断，或者增加过期时间机制
      if (Object.keys(this.articles).length > 0 && this.articles.frontend.length > 0) {
        return
      }

      this.isLoading = true
      this.error = null
      try {
        console.log('📡 Fetching article index from API...')
        const response = await fetch(`${API_BASE_URL}/articles/index`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()

        // 数据结构验证：确保返回的是一个对象，键是分类名，值是数组
        if (typeof data !== 'object' || data === null) {
          throw new Error('API return invalid format')
        }

        // 将后端返回的分类数据映射到这里的 state
        // 使用解构赋值来处理默认值，防止某个键不存在导致错误
        const {
          frontend = [],
          topics = [],
          novels = [],
          tools = [],
          ...otherCategories // 捕获未来可能新增的其他分类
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

    /**
     * 2. 获取单篇文章详情 (替换原来的 fetchArticle)
     * 请求后端的 /api/article/<category>/<id> 接口
     * @param category 分类 slug (如 'frontend')
     * @param id 文章 slug (如 'about-blog')
     */
    async fetchArticle(category: string, id: string) {
      // 如果当前已经加载了这篇文章，就不重复请求
      if (this.currentArticle && this.currentArticle.id === id) {
        return
      }

      this.isLoading = true
      this.currentArticle = null // 先清空旧数据，避免闪烁
      this.error = null
      this.relatedArticles = []

      try {
        console.log(`📡 Fetching article: ${category}/${id}...`)
        // 注意：这里需要传入 category 和 id 两个参数来构建 URL
        const url = `${API_BASE_URL}/article/${category}/${id}`
        const response = await fetch(url)

        if (!response.ok) {
          // 如果是 404，抛出特定错误
          if (response.status === 404) {
            throw new Error('文章不存在 (404)')
          }
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        // 直接解析 JSON，后端返回的数据里已经包含了 content 字段
        const articleData: ArticleDetail = await response.json()

        this.currentArticle = articleData
        console.log(`✅ Article '${id}' loaded successfully.`)

        // 获取点赞状态
        this.fetchLikeStatus(id)

        // 获取相关文章
        this.fetchRelatedArticles(id)
      } catch (error) {
        console.error(`💥 加载文章内容失败 [${category}/${id}]:`, error)
        this.error = error instanceof Error ? error.message : '未知错误'
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 3. 获取点赞状态
     */
    async fetchLikeStatus(articleId: string) {
      const userHash = getUserHash()
      try {
        const response = await fetch(
          `${API_BASE_URL}/article/${articleId}/like/status?user_hash=${userHash}`
        )
        if (response.ok) {
          const data = await response.json()
          this.hasLiked = data.liked
        }
      } catch (error) {
        console.error('获取点赞状态失败:', error)
      }
    },

    /**
     * 4. 点赞文章
     */
    async likeArticle(articleId: string): Promise<{ success: boolean; likeCount?: number; message?: string }> {
      if (this.hasLiked) {
        return { success: false, message: '已经点赞过了' }
      }

      const userHash = getUserHash()
      try {
        const response = await fetch(`${API_BASE_URL}/article/${articleId}/like`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_hash: userHash })
        })

        const data = await response.json()

        if (response.ok) {
          this.hasLiked = true
          if (this.currentArticle && this.currentArticle.id === articleId) {
            this.currentArticle.like_count = data.like_count
          }
          return { success: true, likeCount: data.like_count }
        } else {
          return { success: false, message: data.error || '点赞失败' }
        }
      } catch (error) {
        console.error('点赞失败:', error)
        return { success: false, message: '网络错误' }
      }
    },

    /**
     * 5. 获取相关文章
     */
    async fetchRelatedArticles(articleId: string) {
      try {
        const response = await fetch(`${API_BASE_URL}/article/${articleId}/related`)
        if (response.ok) {
          const data = await response.json()
          this.relatedArticles = data.related || []
        }
      } catch (error) {
        console.error('获取相关文章失败:', error)
      }
    },

    /**
     * 6. 获取所有标签
     */
    async fetchAllTags() {
      if (this.allTags.length > 0) return

      try {
        const response = await fetch(`${API_BASE_URL}/tags`)
        if (response.ok) {
          const data = await response.json()
          this.allTags = data.tags || []
        }
      } catch (error) {
        console.error('获取标签列表失败:', error)
      }
    },
  },
})
