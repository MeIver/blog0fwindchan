<template>
  <div class="comment-section">
    <div class="comment-header">
      <h3 class="comment-title">
        <i class="fas fa-comments"></i>
        评论 <span class="comment-count">({{ commentStore.getTotalCount() }})</span>
      </h3>
    </div>

    <div class="comment-form glass-container">
      <div class="form-row">
        <div class="form-group">
          <label>昵称 <span class="required">*</span></label>
          <input
            v-model="form.nickname"
            type="text"
            class="modal-input"
            placeholder="你的昵称"
            maxlength="50"
          />
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <input
            v-model="form.email"
            type="email"
            class="modal-input"
            placeholder="用于显示头像（可选）"
          />
        </div>
        <div class="form-group">
          <label>网站</label>
          <input
            v-model="form.website"
            type="url"
            class="modal-input"
            placeholder="你的网站（可选）"
          />
        </div>
      </div>

      <div class="form-group content-group">
        <label>评论内容 <span class="required">*</span></label>
        <MarkdownEditor
          v-model="form.content"
          placeholder="支持 Markdown 语法，说点什么吧..."
        />
      </div>

      <div class="form-actions">
        <span v-if="replyingTo" class="reply-hint">
          回复 <strong>@{{ replyingTo.nickname }}</strong>
          <button class="cancel-reply" @click="cancelReply">
            <i class="fas fa-times"></i>
          </button>
        </span>
        <button
          class="modal-btn-primary submit-btn"
          :disabled="!isFormValid || submitting"
          @click="submitComment"
        >
          <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-paper-plane"></i>
          {{ submitting ? '发表中...' : '发表评论' }}
        </button>
      </div>
    </div>

    <div class="comments-list">
      <div v-if="commentStore.loading" class="loading-state">
        <i class="fas fa-circle-notch fa-spin"></i>
        <span>加载评论中...</span>
      </div>

      <div v-else-if="commentStore.comments.length === 0" class="empty-state">
        <i class="fas fa-comment-dots"></i>
        <p>暂无评论，快来抢沙发吧！</p>
      </div>

      <template v-else>
        <CommentItem
          v-for="comment in commentStore.comments"
          :key="comment.id"
          :comment="comment"
          @reply="handleReply"
          @delete="handleDelete"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useCommentStore } from '@/views/stores/commentStore'
import { useAdminStore } from '@/views/stores/adminStore'
import { useToast } from '@/composables/useToast'
import MarkdownEditor from '@/components/common/MarkdownEditor.vue'
import CommentItem from './CommentItem.vue'
import type { Comment } from '@/types/comment'

const props = defineProps<{
  articleSlug: string
}>()

const commentStore = useCommentStore()
const adminStore = useAdminStore()
const { notify, confirm } = useToast()

const form = ref({
  nickname: '',
  email: '',
  website: '',
  content: '',
})

const replyingTo = ref<Comment | null>(null)
const submitting = ref(false)

const isFormValid = computed(() => {
  return form.value.nickname.trim() && form.value.content.trim()
})

watch(
  () => props.articleSlug,
  (slug) => {
    if (slug) {
      commentStore.fetchComments(slug)
    }
  },
  { immediate: true }
)

onMounted(() => {
  const savedNickname = localStorage.getItem('comment_nickname')
  const savedEmail = localStorage.getItem('comment_email')
  const savedWebsite = localStorage.getItem('comment_website')

  if (savedNickname) form.value.nickname = savedNickname
  if (savedEmail) form.value.email = savedEmail
  if (savedWebsite) form.value.website = savedWebsite

  if (adminStore.isAuthenticated) {
    form.value.nickname = '博主'
  }
})

const submitComment = async () => {
  if (!isFormValid.value || submitting.value) return

  submitting.value = true

  try {
    const data = {
      article_slug: props.articleSlug,
      nickname: form.value.nickname.trim(),
      content: form.value.content.trim(),
      email: form.value.email.trim() || undefined,
      website: form.value.website.trim() || undefined,
      parent_id: replyingTo.value?.id || null,
    }

    const result = await commentStore.addComment(data)

    if (result) {
      notify({
        type: 'success',
        message: replyingTo.value ? '回复成功！' : '评论发表成功！',
      })

      form.value.content = ''
      replyingTo.value = null

      localStorage.setItem('comment_nickname', form.value.nickname)
      if (form.value.email) localStorage.setItem('comment_email', form.value.email)
      if (form.value.website) localStorage.setItem('comment_website', form.value.website)
    } else {
      notify({
        type: 'error',
        message: commentStore.error || '发表失败，请稍后重试',
      })
    }
  } catch (err) {
    notify({
      type: 'error',
      message: '发表失败，请稍后重试',
    })
  } finally {
    submitting.value = false
  }
}

const handleReply = (comment: Comment) => {
  replyingTo.value = comment
  document.querySelector('.comment-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const cancelReply = () => {
  replyingTo.value = null
}

const handleDelete = async (comment: Comment) => {
  const isConfirmed = await confirm(
    `确定要删除这条评论吗？${comment.replies?.length ? '其下的回复也会一并删除。' : ''}`,
    '删除评论'
  )

  if (isConfirmed) {
    const success = await commentStore.deleteComment(comment.id)
    if (success) {
      notify({
        type: 'success',
        message: '评论已删除',
      })
    } else {
      notify({
        type: 'error',
        message: '删除失败',
      })
    }
  }
}
</script>

<style scoped>
.comment-section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.dark-theme .comment-section {
  border-top-color: rgba(255, 255, 255, 0.1);
}

.comment-header {
  margin-bottom: 24px;
}

.comment-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.3rem;
  color: var(--text-color);
}

.comment-title i {
  color: var(--accent-color, #0077ff);
}

.comment-count {
  font-size: 0.9rem;
  color: var(--text-color-secondary, #666);
  font-weight: normal;
}

.comment-form {
  padding: 20px;
  margin-bottom: 30px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.9rem;
  color: var(--text-color-secondary, #666);
}

.required {
  color: #ff4757;
}

.content-group {
  margin-bottom: 16px;
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
}

.reply-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(0, 119, 255, 0.1);
  border-radius: 20px;
  font-size: 0.9rem;
  color: var(--accent-color, #0077ff);
}

.cancel-reply {
  border: none;
  background: transparent;
  color: var(--accent-color, #0077ff);
  cursor: pointer;
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel-reply:hover {
  color: #ff4757;
}

.submit-btn {
  min-width: 120px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--text-color-secondary, #999);
  gap: 12px;
}

.loading-state i,
.empty-state i {
  font-size: 2rem;
}

.empty-state p {
  margin: 0;
}
</style>
