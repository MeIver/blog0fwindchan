/**
 * @file commentStore.ts
 * @description 评论状态管理 Store
 */

import { defineStore } from 'pinia'
import api from '@/api/index'
import type { Comment, CreateCommentRequest } from '@/types/comment'

interface CommentState {
  comments: Comment[]
  isLoading: boolean
  error: string | null
}

export const useCommentStore = defineStore('comment', {
  state: (): CommentState => ({
    comments: [],
    isLoading: false,
    error: null,
  }),

  getters: {
    /** 获取顶级评论（不含回复） */
    topLevelComments: (state): Comment[] => {
      return state.comments.filter((c) => !c.parent_id && !c.is_deleted)
    },

    /** 获取评论总数（包括回复） */
    totalCommentCount: (state): number => {
      let count = 0
      state.comments.forEach((c) => {
        if (!c.is_deleted) {
          count++
          if (c.replies) {
            count += c.replies.filter((r) => !r.is_deleted).length
          }
        }
      })
      return count
    },
  },

  actions: {
    /**
     * 获取文章评论列表
     * @param articleSlug 文章标识
     */
    async fetchComments(articleSlug: string): Promise<void> {
      this.isLoading = true
      this.error = null

      try {
        const response = await api.get(`/comments/${articleSlug}`)
        this.comments = response.data.comments || []
      } catch (error) {
        console.error('获取评论失败:', error)
        this.error = error instanceof Error ? error.message : '获取评论失败'
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 添加新评论
     * @param data 评论数据
     */
    async addComment(data: CreateCommentRequest): Promise<Comment | null> {
      this.isLoading = true
      this.error = null

      try {
        const response = await api.post('/comments', data)
        const newComment = response.data.comment

        // 如果是回复，更新父评论的 replies 数组
        if (data.parent_id) {
          const parentComment = this.comments.find((c) => c.id === data.parent_id)
          if (parentComment) {
            if (!parentComment.replies) {
              parentComment.replies = []
            }
            parentComment.replies.unshift(newComment)
          }
        } else {
          // 顶级评论，添加到列表开头
          this.comments.unshift(newComment)
        }

        return newComment
      } catch (error) {
        console.error('添加评论失败:', error)
        this.error = error instanceof Error ? error.message : '添加评论失败'
        return null
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 删除评论（管理员）
     * @param commentId 评论ID
     */
    async deleteComment(commentId: number): Promise<boolean> {
      this.isLoading = true
      this.error = null

      try {
        await api.delete(`/comments/${commentId}`)

        // 本地标记为已删除
        const comment = this.comments.find((c) => c.id === commentId)
        if (comment) {
          comment.is_deleted = true
        } else {
          // 可能在回复中
          this.comments.forEach((c) => {
            if (c.replies) {
              const reply = c.replies.find((r) => r.id === commentId)
              if (reply) {
                reply.is_deleted = true
              }
            }
          })
        }

        return true
      } catch (error) {
        console.error('删除评论失败:', error)
        this.error = error instanceof Error ? error.message : '删除评论失败'
        return false
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 清空评论列表
     */
    clearComments(): void {
      this.comments = []
      this.error = null
    },
  },
})
