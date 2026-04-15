// frontend/src/views/stores/commentStore.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api/index'

/**
 * 评论数据接口。
 */
export interface Comment {
  id: number
  article_slug: string
  nickname: string
  email?: string
  website?: string
  content: string
  parent_id?: number | null
  parent_nickname?: string | null
  is_admin: boolean
  created_at: string
  replies: Comment[]
}

/**
 * 评论表单数据接口。
 */
export interface CommentFormData {
  article_slug: string
  nickname: string
  email?: string
  website?: string
  content: string
  parent_id?: number | null
}

/**
 * 评论状态仓库。
 */
export const useCommentStore = defineStore('comment', () => {
  const comments = ref<Comment[]>([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref<string | null>(null)
  const total = ref(0)

  /**
   * 获取指定文章的所有评论。
   *
   * @param articleSlug - 文章唯一标识。
   */
  const fetchComments = async (articleSlug: string) => {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<{ comments: Comment[]; total: number }>(
        `/comments/${articleSlug}`,
      )
      comments.value = data.comments || []
      total.value = data.total || 0
    } catch (err: unknown) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = '获取评论失败'
      }
      console.error('💥 Failed to load comments:', err)
    } finally {
      loading.value = false
    }
  }

  /**
   * 发表新评论。
   *
   * @param formData - 评论表单数据。
   * @throws {Error} 请求失败时抛出异常。
   */
  const postComment = async (formData: CommentFormData) => {
    submitting.value = true
    error.value = null
    try {
      const { data } = await api.post<{ message: string; comment: Comment }>('/comments', formData)
      if (formData.parent_id) {
        const parentComment = findCommentById(comments.value, formData.parent_id)
        if (parentComment) {
          data.comment.parent_nickname = parentComment.nickname
          parentComment.replies.push(data.comment)
        }
      } else {
        comments.value.unshift(data.comment)
        total.value++
      }
      return data.comment
    } catch (err: unknown) {
      if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = '发表评论失败'
      }
      console.error('💥 Failed to post comment:', err)
      throw err
    } finally {
      submitting.value = false
    }
  }

  /**
   * 删除评论（仅管理员）。
   *
   * @param id - 评论 ID。
   * @throws {Error} 请求失败时抛出异常。
   */
  const deleteComment = async (id: number) => {
    try {
      await api.delete(`/comments/${id}`)
      removeCommentById(comments.value, id)
      total.value = Math.max(0, total.value - 1)
    } catch (err: unknown) {
      console.error('💥 Failed to delete comment:', err)
      throw err
    }
  }

  /**
   * 递归查找评论。
   *
   * @param list - 评论列表。
   * @param id - 目标评论 ID。
   * @returns 找到的评论或 undefined。
   */
  const findCommentById = (list: Comment[], id: number | null): Comment | undefined => {
    if (!id) return undefined
    for (const comment of list) {
      if (comment.id === id) return comment
      const found = findCommentById(comment.replies, id)
      if (found) return found
    }
    return undefined
  }

  /**
   * 递归删除评论。
   *
   * @param list - 评论列表。
   * @param id - 目标评论 ID。
   * @returns 是否删除成功。
   */
  const removeCommentById = (list: Comment[], id: number): boolean => {
    const index = list.findIndex((c) => c.id === id)
    if (index !== -1) {
      list.splice(index, 1)
      return true
    }
    for (const comment of list) {
      if (removeCommentById(comment.replies, id)) {
        return true
      }
    }
    return false
  }

  return {
    comments,
    loading,
    submitting,
    error,
    total,
    fetchComments,
    postComment,
    deleteComment,
  }
})
