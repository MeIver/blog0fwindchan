<template>
  <div :class="['comment-item', { 'is-reply': isReply }]">
    <div class="comment-avatar">
      <img v-if="avatarUrl" :src="avatarUrl" :alt="comment.nickname" />
      <div v-else class="avatar-placeholder">
        {{ comment.nickname.charAt(0).toUpperCase() }}
      </div>
      <span v-if="comment.is_admin" class="admin-badge">博主</span>
    </div>

    <div class="comment-body">
      <div class="comment-meta">
        <span class="comment-author">
          {{ comment.nickname }}
        </span>
        <span class="comment-time">{{ formatTime(comment.created_at) }}</span>
      </div>

      <div class="comment-content markdown-content">
        <VueMarkdown :source="comment.content" :options="markdownOptions" />
      </div>

      <div class="comment-actions">
        <button class="action-btn" @click="$emit('reply', comment)">
          <i class="fas fa-reply"></i>
          回复
        </button>
        <button
          v-if="isAdmin"
          class="action-btn delete-btn"
          @click="$emit('delete', comment)"
        >
          <i class="fas fa-trash"></i>
          删除
        </button>
      </div>

      <div v-if="comment.replies?.length" class="replies-list">
        <CommentItem
          v-for="reply in comment.replies"
          :key="reply.id"
          :comment="reply"
          :is-reply="true"
          @reply="$emit('reply', $event)"
          @delete="$emit('delete', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAdminStore } from '@/views/stores/adminStore'
import { VueMarkdown, type MarkdownOptions } from '@/composables/useArticleContent'
import type { Comment } from '@/types/comment'

const props = defineProps<{
  comment: Comment
  isReply?: boolean
}>()

defineEmits<{
  reply: [comment: Comment]
  delete: [comment: Comment]
}>()

const adminStore = useAdminStore()

const isAdmin = computed(() => adminStore.isAuthenticated)

const markdownOptions: MarkdownOptions = {
  linkify: true,
  typographer: true,
  html: false,
  breaks: true,
}

const avatarUrl = computed(() => {
  if (props.comment.email) {
    const hash = props.comment.email.trim().toLowerCase()
    return `https://www.gravatar.com/avatar/${simpleHash(hash)}?d=identicon&s=48`
  }
  return null
})

const simpleHash = (str: string): string => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16)
}

const formatTime = (dateStr: string): string => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`

  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  transition: all 0.2s;
}

.dark-theme .comment-item {
  background: rgba(0, 0, 0, 0.2);
}

.comment-item:hover {
  background: rgba(255, 255, 255, 0.7);
}

.dark-theme .comment-item:hover {
  background: rgba(0, 0, 0, 0.3);
}

.comment-item.is-reply {
  margin-top: 12px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.03);
}

.dark-theme .comment-item.is-reply {
  background: rgba(255, 255, 255, 0.03);
}

.comment-avatar {
  position: relative;
  flex-shrink: 0;
}

.comment-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-color, #0077ff), #00c6ff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.1rem;
}

.admin-badge {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--accent-color, #0077ff);
  color: white;
  font-size: 0.65rem;
  padding: 1px 6px;
  border-radius: 10px;
  white-space: nowrap;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.comment-author {
  font-weight: 600;
  color: var(--text-color);
}

.comment-time {
  font-size: 0.85rem;
  color: var(--text-color-secondary, #999);
}

.comment-content {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-color);
  word-break: break-word;
}

.comment-content :deep(p) {
  margin: 0 0 8px;
}

.comment-content :deep(p:last-child) {
  margin-bottom: 0;
}

.comment-content :deep(code) {
  background: rgba(0, 0, 0, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'JetBrainsMono', monospace;
  font-size: 0.9em;
}

.dark-theme .comment-content :deep(code) {
  background: rgba(255, 255, 255, 0.1);
}

.comment-content :deep(pre) {
  background: rgba(0, 0, 0, 0.05);
  padding: 10px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 8px 0;
}

.dark-theme .comment-content :deep(pre) {
  background: rgba(255, 255, 255, 0.05);
}

.comment-content :deep(a) {
  color: var(--accent-color, #0077ff);
  text-decoration: none;
}

.comment-content :deep(a:hover) {
  text-decoration: underline;
}

.comment-actions {
  display: flex;
  gap: 12px;
  margin-top: 10px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: none;
  background: transparent;
  color: var(--text-color-secondary, #999);
  font-size: 0.85rem;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--accent-color, #0077ff);
}

.dark-theme .action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.action-btn.delete-btn:hover {
  color: #ff4757;
}

.replies-list {
  margin-top: 12px;
  padding-left: 12px;
  border-left: 2px solid rgba(0, 0, 0, 0.1);
}

.dark-theme .replies-list {
  border-left-color: rgba(255, 255, 255, 0.1);
}
</style>
