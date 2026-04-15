export interface Tag {
  id: number
  name: string
  slug: string
}

export interface BaseArticle {
  id: string
  uid: string
  title: string
  date: string
  content?: string
  view_count?: number
  like_count?: number
  tags?: Tag[]
}

export interface Article extends BaseArticle {
  category: 'frontend' | 'tools' | 'topics' | 'novels'
  category_slug?: string
}

export interface RelatedArticle {
  id: string
  title: string
  date: string
  category: string | null
  score: number
  tags: Tag[]
}

export type Story = Article
