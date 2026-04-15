/**
 * @file comment.ts
 * @description 评论系统类型定义
 */

/** 评论数据接口 */
export interface Comment {
  id: number
  article_slug: string
  author_name: string
  author_email?: string
  content: string
  parent_id?: number
  created_at: string
  is_deleted: boolean
  replies?: Comment[]
}

/** 创建评论请求参数 */
export interface CreateCommentRequest {
  article_slug: string
  content: string
  author_name?: string
  author_email?: string
  parent_id?: number
}

/** 评论列表响应 */
export interface CommentsResponse {
  comments: Comment[]
}

/** 评论表单状态 */
export interface CommentFormState {
  author_name: string
  author_email: string
  content: string
}
