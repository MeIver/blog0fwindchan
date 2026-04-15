<!--
  @file CommentItem.vue
  @description 单个评论项组件，支持嵌套回复展示
-->
<template>
  <div :class="['comment-item', { 'is-reply': isReply, 'is-deleted': comment.is_deleted }]">
    <div class="comment-avatar">
      <div class="avatar-placeholder">
        {{ comment.author_name.charAt(0).toUpperCase() }}
      </div>
    </div>

    <div class="comment-content">
      <!-- 评论头部 -->
      <div class="comment-header">
        <span class="author-name">{{ comment.author_name }}</span>
        <span class="comment-time" :title="formatFullTime(comment.created_at)">
          {{ formatRelativeTime(comment.created_at) }}
        </span>
        <span v-if="comment.is_deleted" class="deleted-badge">已删除</span>
      </div>

      <!-- 评论正文 -->
      <div v-if="!comment.is_deleted" class="comment-body markdown-body" v-html="renderedContent"></div>
      <div v-else class="comment-body deleted">
        <i class="fas fa-trash-alt"></i>
        该评论已被删除
      </div>

      <!-- 评论操作栏 -->
      <div v-if="!comment.is_deleted" class="comment-actions">
        <button
          type="button"
          class="action-btn"
          @click="$emit('reply', comment)"
        >
          <i class="fas fa-reply"></i>
          <span>回复</span>
        </button>
        <button
          v-if="isAdmin"
          type="button"
          class="action-btn delete"
          @click="$emit('delete', comment.id)"
        >
          <i class="fas fa-trash-alt"></i>
          <span>删除</span>
        </button>
      </div>

      <!-- 嵌套回复列表 -->
      <div v-if="comment.replies && comment.replies.length > 0" class="replies-list">
        <CommentItem
          v-for="reply in comment.replies"
          :key="reply.id"
          :comment="reply"
          :is-reply="true"
          :is-admin="isAdmin"
          @reply="$emit('reply', $event)"
          @delete="$emit('delete', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import type { Comment } from '@/types/comment'

const props = defineProps<{
  comment: Comment
  isReply?: boolean
  isAdmin?: boolean
}>()

defineEmits<{
  (e: 'reply', comment: Comment): void
  (e: 'delete', commentId: number): void
}>()

// 初始化 markdown-it
const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: true,
})

const renderedContent = computed(() => {
  return md.render(props.comment.content)
})

const formatFullTime = (timeStr: string): string => {
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatRelativeTime = (timeStr: string): string => {
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  const year = 365 * day

  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .comment-item {
  border-color: rgba(255, 255, 255, 0.05);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-item.is-reply {
  padding: 12px 0;
}

.comment-item.is-deleted {
  opacity: 0.6;
}

/* 头像 */
.comment-avatar {
  flex-shrink: 0;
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
  font-weight: 600;
  font-size: 1rem;
}

.is-reply .avatar-placeholder {
  width: 32px;
  height: 32px;
  font-size: 0.85rem;
}

/* 评论内容 */
.comment-content {
  flex: 1;
  min-width: 0;
}

/* 头部 */
.comment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.author-name {
  font-weight: 600;
  color: var(--text-color);
  font-size: 0.95rem;
}

.comment-time {
  font-size: 0.8rem;
  color: var(--text-color-secondary, #999);
}

.deleted-badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  background: rgba(255, 71, 87, 0.1);
  color: #ff4757;
  border-radius: 4px;
}

/* 评论正文 */
.comment-body {
  font-size: 0.95rem;
  line-height: 1.7;
  color: var(--text-color);
  word-wrap: break-word;
}

.comment-body.deleted {
  color: var(--text-color-secondary, #999);
  font-style: italic;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Markdown 样式 */
.comment-body :deep(p) {
  margin: 0 0 10px;
}

.comment-body :deep(p:last-child) {
  margin-bottom: 0;
}

.comment-body :deep(strong) {
  font-weight: 600;
}

.comment-body :deep(em) {
  font-style: italic;
}

.comment-body :deep(del) {
  text-decoration: line-through;
  opacity: 0.7;
}

.comment-body :deep(code) {
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'JetBrainsMono', monospace;
  font-size: 0.9em;
}

.dark-theme .comment-body :deep(code) {
  background: rgba(255, 255, 255, 0.1);
}

.comment-body :deep(pre) {
  background: rgba(0, 0, 0, 0.05);
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 8px 0;
}

.dark-theme .comment-body :deep(pre) {
  background: rgba(255, 255, 255, 0.05);
}

.comment-body :deep(pre code) {
  background: none;
  padding: 0;
}

.comment-body :deep(blockquote) {
  border-left: 3px solid var(--accent-color, #0077ff);
  padding-left: 12px;
  margin: 8px 0;
  color: var(--text-color-secondary, #666);
}

.comment-body :deep(ul),
.comment-body :deep(ol) {
  margin: 8px 0;
  padding-left: 24px;
}

.comment-body :deep(li) {
  margin: 4px 0;
}

.comment-body :deep(a) {
  color: var(--accent-color, #0077ff);
  text-decoration: none;
}

.comment-body :deep(a:hover) {
  text-decoration: underline;
}

/* 操作栏 */
.comment-actions {
  display: flex;
  gap: 16px;
  margin-top: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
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

.action-btn.delete:hover {
  color: #ff4757;
}

/* 回复列表 */
.replies-list {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 2px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .replies-list {
  border-color: rgba(255, 255, 255, 0.05);
}
</style>
