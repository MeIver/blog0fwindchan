<!--
  @file CommentSection.vue
  @description 评论区域主组件，整合评论列表和表单
-->
<template>
  <section class="comment-section">
    <div class="section-header">
      <h3 class="section-title">
        <i class="fas fa-comments"></i>
        评论
        <span v-if="commentStore.totalCommentCount > 0" class="comment-count">
          {{ commentStore.totalCommentCount }}
        </span>
      </h3>
    </div>

    <!-- 评论列表 -->
    <div class="comments-container">
      <div v-if="commentStore.isLoading && commentStore.comments.length === 0" class="loading-state">
        <i class="fas fa-circle-notch fa-spin"></i>
        <span>加载评论中...</span>
      </div>

      <div v-else-if="commentStore.comments.length === 0" class="empty-state">
        <i class="far fa-comment-dots"></i>
        <p>暂无评论，来发表第一条评论吧！</p>
      </div>

      <div v-else class="comments-list">
        <CommentItem
          v-for="comment in commentStore.topLevelComments"
          :key="comment.id"
          :comment="comment"
          :is-admin="isAdmin"
          @reply="handleReply"
          @delete="handleDelete"
        />
      </div>
    </div>

    <!-- 评论表单 -->
    <div class="comment-form-wrapper">
      <h4 class="form-title">
        {{ replyingTo ? '发表回复' : '发表评论' }}
      </h4>
      <CommentForm
        ref="commentFormRef"
        :is-reply="!!replyingTo"
        :reply-to="replyingTo"
        :is-submitting="isSubmitting"
        @submit="handleSubmit"
        @cancel-reply="cancelReply"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useCommentStore } from '@/views/stores/commentStore'
import { useAdminStore } from '@/views/stores/adminStore'
import { useToast } from '@/composables/useToast'
import CommentItem from './CommentItem.vue'
import CommentForm from './CommentForm.vue'
import type { Comment, CommentFormState } from '@/types/comment'

const props = defineProps<{
  articleSlug: string
}>()

const commentStore = useCommentStore()
const adminStore = useAdminStore()
const { notify, confirm } = useToast()

const commentFormRef = ref<InstanceType<typeof CommentForm>>()
const isSubmitting = ref(false)
const replyingTo = ref<Comment | null>(null)

const isAdmin = computed(() => adminStore.isAuthenticated)

// 监听文章变化，重新加载评论
watch(
  () => props.articleSlug,
  (newSlug) => {
    if (newSlug) {
      commentStore.clearComments()
      commentStore.fetchComments(newSlug)
      replyingTo.value = null
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (props.articleSlug) {
    commentStore.fetchComments(props.articleSlug)
  }
})

const handleReply = (comment: Comment) => {
  replyingTo.value = comment
  // 滚动到表单并聚焦
  setTimeout(() => {
    commentFormRef.value?.focus()
  }, 100)
}

const cancelReply = () => {
  replyingTo.value = null
}

const handleSubmit = async (formData: CommentFormState) => {
  if (!props.articleSlug) return

  isSubmitting.value = true

  try {
    const result = await commentStore.addComment({
      article_slug: props.articleSlug,
      content: formData.content,
      author_name: formData.author_name || undefined,
      author_email: formData.author_email || undefined,
      parent_id: replyingTo.value?.id,
    })

    if (result) {
      notify({
        type: 'success',
        message: replyingTo.value ? '回复发表成功！' : '评论发表成功！',
      })
      commentFormRef.value?.reset()
      replyingTo.value = null
    } else {
      notify({
        type: 'error',
        message: commentStore.error || '发表失败，请重试',
      })
    }
  } catch {
    notify({
      type: 'error',
      message: '发表失败，请重试',
    })
  } finally {
    isSubmitting.value = false
  }
}

const handleDelete = async (commentId: number) => {
  const confirmed = await confirm('确定要删除这条评论吗？删除后无法恢复。', '删除确认')

  if (confirmed) {
    const success = await commentStore.deleteComment(commentId)
    if (success) {
      notify({
        type: 'success',
        message: '评论已删除',
      })
    } else {
      notify({
        type: 'error',
        message: commentStore.error || '删除失败',
      })
    }
  }
}
</script>

<style scoped>
.comment-section {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

.dark-theme .comment-section {
  border-color: rgba(255, 255, 255, 0.08);
}

/* 区域标题 */
.section-header {
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text-color);
  margin: 0;
}

.section-title i {
  color: var(--accent-color, #0077ff);
}

.comment-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 8px;
  background: var(--accent-color, #0077ff);
  color: white;
  font-size: 0.85rem;
  font-weight: 500;
  border-radius: 12px;
}

/* 评论容器 */
.comments-container {
  margin-bottom: 32px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  color: var(--text-color-secondary, #999);
  text-align: center;
}

.loading-state i,
.empty-state i {
  font-size: 2.5rem;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 0.95rem;
}

.comments-list {
  display: flex;
  flex-direction: column;
}

/* 评论表单区域 */
.comment-form-wrapper {
  background: rgba(0, 0, 0, 0.02);
  border-radius: 16px;
  padding: 24px;
}

.dark-theme .comment-form-wrapper {
  background: rgba(255, 255, 255, 0.02);
}

.form-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-color);
  margin: 0 0 16px;
}

/* 响应式 */
@media (max-width: 640px) {
  .comment-section {
    margin-top: 32px;
    padding-top: 24px;
  }

  .comment-form-wrapper {
    padding: 16px;
  }
}
</style>
