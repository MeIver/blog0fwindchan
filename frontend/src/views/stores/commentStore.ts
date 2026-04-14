import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'
import type { Comment, CommentFormData } from '@/types/comment'

export const useCommentStore = defineStore('comment', () => {
  const comments = ref<Comment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchComments = async (articleSlug: string) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get(`/comments/${articleSlug}`)
      comments.value = response.data.comments
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch comments'
    } finally {
      loading.value = false
    }
  }

  const addComment = async (data: CommentFormData): Promise<Comment | null> => {
    try {
      const response = await api.post('/comments', data)
      const newComment = response.data.comment as Comment

      if (data.parent_id) {
        const parentIndex = comments.value.findIndex(c => c.id === data.parent_id)
        if (parentIndex !== -1) {
          if (!comments.value[parentIndex].replies) {
            comments.value[parentIndex].replies = []
          }
          comments.value[parentIndex].replies.push(newComment)
        }
      } else {
        comments.value.unshift(newComment)
      }

      return newComment
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to add comment'
      return null
    }
  }

  const deleteComment = async (id: number): Promise<boolean> => {
    try {
      await api.delete(`/comments/${id}`)
      comments.value = comments.value.filter(c => c.id !== id)
      comments.value.forEach(comment => {
        if (comment.replies) {
          comment.replies = comment.replies.filter(r => r.id !== id)
        }
      })
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to delete comment'
      return false
    }
  }

  const clearComments = () => {
    comments.value = []
    error.value = null
  }

  const getTotalCount = (): number => {
    let count = comments.value.length
    comments.value.forEach(c => {
      count += c.replies?.length || 0
    })
    return count
  }

  return {
    comments,
    loading,
    error,
    fetchComments,
    addComment,
    deleteComment,
    clearComments,
    getTotalCount,
  }
})
