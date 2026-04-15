import type { Tag } from './tag'

export interface BaseArticle {
  id: string
  uid: string
  title: string
  date: string
  content?: string
}

export interface Article extends BaseArticle {
  category: 'frontend' | 'tools' | 'topics' | 'novels'
}

export interface ArticleStats {
  article_id: number
  view_count: number
  like_count: number
}

export interface ArticleDetail extends BaseArticle {
  tags: Tag[]
  stats: ArticleStats
  has_liked: boolean
}

export interface RelatedArticle {
  id: string
  uid: string
  title: string
  date: string
  category: string
  tags: Tag[]
}

export interface LikeResponse {
  message: string
  liked: boolean
  like_count: number
}

export type Story = Article
