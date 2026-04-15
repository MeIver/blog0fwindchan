/**
 * 标签类型定义
 */

export interface Tag {
  id: number
  name: string
  color?: string
}

export interface TagWithArticles extends Tag {
  articles: ArticleWithTags[]
}

export interface ArticleWithTags {
  id: string
  uid: string
  title: string
  date: string
  tags: Tag[]
}

export interface CreateTagRequest {
  name: string
  color?: string
}

export interface UpdateTagRequest {
  name?: string
  color?: string
}
