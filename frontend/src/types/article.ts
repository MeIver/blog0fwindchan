export interface Tag {
  id: number
  name: string
  slug: string
  description?: string
  article_count?: number
}

export interface ArticleStats {
  view_count: number
  like_count: number
  last_viewed_at?: string
}

export interface BaseArticle {
  id: string
  uid: string
  title: string
  date: string
  content?: string
  tags?: Tag[]
  stats?: ArticleStats
  has_liked?: boolean
}

export interface Article extends BaseArticle {
  category: 'frontend' | 'tools' | 'topics' | 'novels'
}

export type Story = Article
