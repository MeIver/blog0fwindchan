<!--
  @file CommentForm.vue
  @description 评论表单组件，支持发表评论和回复
-->
<template>
  <div :class="['comment-form', { 'is-reply': isReply }]">
    <div v-if="isReply && replyTo" class="reply-info">
      <i class="fas fa-reply"></i>
      <span>回复 <strong>{{ replyTo.author_name }}</strong></span>
      <button type="button" class="cancel-reply-btn" @click="$emit('cancelReply')">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- 用户信息输入（仅顶级评论显示） -->
    <div v-if="!isReply" class="user-info-row">
      <div class="input-group">
        <i class="fas fa-user"></i>
        <input
          v-model="formData.author_name"
          type="text"
          placeholder="您的昵称（选填）"
          maxlength="50"
        />
      </div>
      <div class="input-group">
        <i class="fas fa-envelope"></i>
        <input
          v-model="formData.author_email"
          type="email"
          placeholder="邮箱（选填，不会公开）"
          maxlength="100"
        />
      </div>
    </div>

    <!-- Markdown 编辑器 -->
    <MarkdownEditor
      ref="editorRef"
      v-model="formData.content"
      :placeholder="placeholder"
      :rows="isReply ? 4 : 6"
    />

    <!-- 提交按钮 -->
    <div class="form-actions">
      <span v-if="errorMessage" class="error-message">
        <i class="fas fa-exclamation-circle"></i>
        {{ errorMessage }}
      </span>
      <button
        type="button"
        class="submit-btn"
        :disabled="isSubmitting || !canSubmit"
        @click="handleSubmit"
      >
        <i v-if="isSubmitting" class="fas fa-circle-notch fa-spin"></i>
        <i v-else class="fas fa-paper-plane"></i>
        <span>{{ isReply ? '发表回复' : '发表评论' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import MarkdownEditor from './MarkdownEditor.vue'
import type { Comment, CommentFormState } from '@/types/comment'

const props = defineProps<{
  isReply?: boolean
  replyTo?: Comment | null
  isSubmitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', data: CommentFormState): void
  (e: 'cancelReply'): void
}>()

const editorRef = ref<InstanceType<typeof MarkdownEditor>>()
const errorMessage = ref('')

const formData = ref<CommentFormState>({
  author_name: '',
  author_email: '',
  content: '',
})

const placeholder = computed(() => {
  return props.isReply ? '写下您的回复...' : '写下您的评论，支持 Markdown 语法...'
})

const canSubmit = computed(() => {
  return formData.value.content.trim().length > 0
})

// 监听回复对象变化，清空表单
watch(
  () => props.replyTo,
  (newVal) => {
    if (!newVal) {
      // 取消回复时不清空内容，保留用户输入
      errorMessage.value = ''
    }
  }
)

const validate = (): boolean => {
  errorMessage.value = ''

  const content = formData.value.content.trim()
  if (!content) {
    errorMessage.value = '请输入评论内容'
    return false
  }

  if (content.length > 5000) {
    errorMessage.value = '评论内容过长，最多5000字符'
    return false
  }

  const authorName = formData.value.author_name.trim()
  if (authorName.length > 50) {
    errorMessage.value = '昵称过长，最多50字符'
    return false
  }

  const authorEmail = formData.value.author_email.trim()
  if (authorEmail && authorEmail.length > 100) {
    errorMessage.value = '邮箱过长，最多100字符'
    return false
  }

  // 简单的邮箱格式验证
  if (authorEmail && !isValidEmail(authorEmail)) {
    errorMessage.value = '请输入有效的邮箱地址'
    return false
  }

  return true
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const handleSubmit = () => {
  if (!validate()) return

  emit('submit', { ...formData.value })
}

// 暴露方法给父组件
defineExpose({
  reset: () => {
    formData.value.content = ''
    if (!props.isReply) {
      formData.value.author_name = ''
      formData.value.author_email = ''
    }
    errorMessage.value = ''
  },
  focus: () => {
    editorRef.value?.focus()
  },
})
</script>

<style scoped>
.comment-form {
  background: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.dark-theme .comment-form {
  background: rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.08);
}

.comment-form.is-reply {
  margin-top: 12px;
  padding: 12px;
}

/* 回复信息 */
.reply-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: rgba(0, 119, 255, 0.08);
  border-radius: 8px;
  font-size: 0.9rem;
  color: var(--text-color);
}

.dark-theme .reply-info {
  background: rgba(0, 119, 255, 0.15);
}

.reply-info i {
  color: var(--accent-color, #0077ff);
}

.cancel-reply-btn {
  margin-left: auto;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--text-color-secondary, #666);
  transition: all 0.2s;
}

.cancel-reply-btn:hover {
  background: rgba(255, 71, 87, 0.1);
  color: #ff4757;
}

/* 用户信息行 */
.user-info-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

@media (max-width: 480px) {
  .user-info-row {
    grid-template-columns: 1fr;
  }
}

.input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  transition: all 0.2s;
}

.dark-theme .input-group {
  background: rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.1);
}

.input-group:focus-within {
  border-color: var(--accent-color, #0077ff);
  box-shadow: 0 0 0 3px rgba(0, 119, 255, 0.1);
}

.input-group i {
  color: var(--text-color-secondary, #999);
  font-size: 0.9rem;
}

.input-group input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.95rem;
  color: var(--text-color);
}

.input-group input::placeholder {
  color: var(--text-color-secondary, #999);
}

/* 表单操作栏 */
.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  gap: 12px;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ff4757;
  font-size: 0.9rem;
}

.submit-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: var(--accent-color, #0077ff);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  margin-left: auto;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 119, 255, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>
