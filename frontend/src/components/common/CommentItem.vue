<!-- src/components/common/CommentItem.vue -->
<template>
  <div class="comment-item" :class="{ 'is-admin': comment.is_admin }">
    <div class="comment-avatar">
      <img :src="avatarUrl" alt="avatar" class="avatar-img" />
      <span v-if="comment.is_admin" class="admin-badge">博主</span>
    </div>

    <div class="comment-content-wrapper">
      <div class="comment-meta">
        <span class="comment-author">
          <a v-if="comment.website" :href="comment.website" target="_blank" rel="noopener">
            {{ comment.nickname }}
          </a>
          <span v-else>{{ comment.nickname }}</span>
        </span>
        <span v-if="comment.parent_nickname" class="reply-to">
          <i class="fas fa-share"></i>
          @{{ comment.parent_nickname }}
        </span>
        <span class="comment-time">{{ formatTime(comment.created_at) }}</span>
      </div>

      <div class="comment-body markdown-content">
        <VueMarkdown :source="comment.content" :options="markdownOptions" />
      </div>

      <div class="comment-actions">
        <button class="action-btn reply-btn" @click="$emit('reply', comment)">
          <i class="fas fa-reply"></i>
          <span>回复</span>
        </button>
        <button
          v-if="isAdmin"
          class="action-btn delete-btn"
          @click="$emit('delete', comment)"
        >
          <i class="fas fa-trash"></i>
          <span>删除</span>
        </button>
      </div>

      <div v-if="comment.replies && comment.replies.length > 0" class="replies-container">
        <CommentItem
          v-for="reply in comment.replies"
          :key="reply.id"
          :comment="reply"
          :article-slug="articleSlug"
          :is-admin="isAdmin"
          @reply="$emit('reply', reply)"
          @delete="$emit('delete', reply)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import md5 from 'md5'
import { computed } from 'vue'
import { useArticleContent } from '@/composables/useArticleContent'
import type { Comment } from '@/views/stores/commentStore'

interface Props {
  comment: Comment
  articleSlug: string
  isAdmin: boolean
}

interface Emits {
  (e: 'reply', comment: Comment): void
  (e: 'delete', comment: Comment): void
}

const props = defineProps<Props>()
defineEmits<Emits>()

const { VueMarkdown, markdownOptions } = useArticleContent()

const avatarUrl = computed(() => {
  const email = props.comment.email || ''
  return `https://cravatar.cn/avatar/${md5(email.trim().toLowerCase())}?d=identicon&s=80`
})

const formatTime = (dateStr: string) => {
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr

  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .comment-item {
  border-bottom-color: rgba(255, 255, 255, 0.05);
}

.comment-item.is-admin .comment-author {
  color: #0077ff;
}

.comment-avatar {
  flex-shrink: 0;
  position: relative;
}

.avatar-img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.admin-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background: #0077ff;
  color: white;
  font-size: 0.65rem;
  padding: 0.15rem 0.4rem;
  border-radius: 8px;
  font-weight: 500;
}

.comment-content-wrapper {
  flex: 1;
  min-width: 0;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.comment-author {
  font-weight: 600;
  font-size: 1rem;
}

.comment-author a {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s;
}

.comment-author a:hover {
  color: #0077ff;
}

.comment-time {
  font-size: 0.85rem;
  color: #888;
}

.reply-to {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.85rem;
  color: #0077ff;
  font-weight: 500;
  background: rgba(0, 119, 255, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
}

.reply-to i {
  font-size: 0.75rem;
  transform: scaleX(-1);
}

.comment-body {
  font-size: 0.95rem;
  line-height: 1.7;
  margin-bottom: 0.75rem;
}

.comment-body :deep(p) {
  margin: 0.5rem 0;
}

.comment-body :deep(code) {
  background: rgba(0, 119, 255, 0.1);
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
  font-size: 0.9em;
}

.comment-body :deep(pre) {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  padding: 1rem;
  margin: 0.5rem 0;
  overflow-x: auto;
}

.dark-theme .comment-body :deep(pre) {
  background: rgba(0, 0, 0, 0.3);
}

.comment-body :deep(a) {
  color: #0077ff;
  text-decoration: none;
}

.comment-body :deep(a:hover) {
  text-decoration: underline;
}

.comment-body :deep(blockquote) {
  border-left: 3px solid #0077ff;
  padding-left: 1rem;
  margin: 0.5rem 0;
  color: #666;
  font-style: italic;
}

.dark-theme .comment-body :deep(blockquote) {
  color: #aaa;
}

.comment-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #666;
  transition: all 0.2s;
}

.dark-theme .action-btn {
  color: #aaa;
}

.reply-btn:hover {
  background: rgba(0, 119, 255, 0.1);
  color: #0077ff;
}

.delete-btn:hover {
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
}

.replies-container {
  margin-top: 1rem;
  padding-left: 2rem;
  border-left: 2px solid rgba(0, 119, 255, 0.2);
}

.replies-container .comment-item {
  padding: 1rem 0;
}

.replies-container .avatar-img {
  width: 36px;
  height: 36px;
}

@media (max-width: 768px) {
  .comment-item {
    gap: 0.75rem;
    padding: 1rem 0;
  }

  .avatar-img {
    width: 40px;
    height: 40px;
  }

  .replies-container {
    padding-left: 1rem;
  }
}
</style>
