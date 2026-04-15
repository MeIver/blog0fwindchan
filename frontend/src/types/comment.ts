export interface Comment {
  id: number
  article_slug: string
  parent_id: number | null
  nickname: string
  email: string | null
  website: string | null
  content: string
  created_at: string
  is_admin: boolean
  replies: Comment[]
}

export interface CommentFormData {
  article_slug: string
  nickname: string
  content: string
  parent_id?: number | null
  email?: string
  website?: string
}
