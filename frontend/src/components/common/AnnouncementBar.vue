<!-- src/components/common/AnnouncementBar.vue -->
<template>
  <div v-if="visibleAnnouncements.length > 0" class="announcement-bar">
    <TransitionGroup name="announcement" tag="div" class="announcement-list">
      <div
        v-for="announcement in visibleAnnouncements"
        :key="announcement.id"
        :class="['announcement-item', `type-${announcement.type}`]"
      >
        <div class="announcement-content">
          <span class="announcement-icon">{{ typeIcon(announcement.type) }}</span>
          <span class="announcement-text" v-html="sanitizeContent(announcement.content)"></span>
        </div>
        <button
          v-if="closable"
          class="announcement-close"
          @click="closeAnnouncement(announcement.id)"
          aria-label="关闭公告"
        >
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useAnnouncementStore, type AnnouncementType } from '@/views/stores/announcementStore'

interface Props {
  closable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  closable: true,
})

const announcementStore = useAnnouncementStore()
const closedIds = ref<Set<number>>(new Set())

// 从本地存储读取已关闭的公告ID
onMounted(() => {
  const stored = localStorage.getItem('closedAnnouncements')
  if (stored) {
    try {
      const ids = JSON.parse(stored)
      closedIds.value = new Set(ids)
    } catch {
      closedIds.value = new Set()
    }
  }
  announcementStore.fetchAnnouncements()
})

// 过滤掉已关闭的公告
const visibleAnnouncements = computed(() => {
  return announcementStore.announcements.filter((a) => !closedIds.value.has(a.id))
})

// 根据类型返回图标
const typeIcon = (type: AnnouncementType): string => {
  const icons: Record<AnnouncementType, string> = {
    info: 'ℹ️',
    warning: '⚠️',
    success: '✅',
    error: '❌',
  }
  return icons[type] || 'ℹ️'
}

// 简单的 HTML 内容净化（防止 XSS）
const sanitizeContent = (content: string): string => {
  // 只允许特定的 HTML 标签
  const allowedTags = ['a', 'b', 'i', 'em', 'strong', 'br', 'span']
  let sanitized = content

  // 移除所有不允许的标签
  const tagRegex = /<(\/?)([^>]+)>/g
  sanitized = sanitized.replace(tagRegex, (match, closing, tag) => {
    const tagName = tag.split(' ')[0].toLowerCase()
    if (allowedTags.includes(tagName)) {
      // 对于 a 标签，只允许 href 和 target 属性
      if (tagName === 'a') {
        const hrefMatch = tag.match(/href="([^"]*)"/)
        const targetMatch = tag.match(/target="([^"]*)"/)
        const href = hrefMatch ? `href="${hrefMatch[1]}"` : ''
        const target = targetMatch ? `target="${targetMatch[1]}"` : 'target="_blank"'
        return `<${closing}a ${href} ${target} rel="noopener noreferrer">`
      }
      return match
    }
    return ''
  })

  return sanitized
}

// 关闭公告
const closeAnnouncement = (id: number) => {
  closedIds.value.add(id)
  // 保存到本地存储（7天后过期）
  const expiration = Date.now() + 7 * 24 * 60 * 60 * 1000
  const data = {
    ids: Array.from(closedIds.value),
    expires: expiration,
  }
  localStorage.setItem('closedAnnouncements', JSON.stringify(data.ids))
}
</script>

<style scoped>
.announcement-bar {
  width: 100%;
}

.announcement-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.announcement-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  line-height: 1.5;
  transition: all 0.3s ease;
}

.announcement-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}

.announcement-icon {
  flex-shrink: 0;
  font-size: 1rem;
}

.announcement-text {
  flex: 1;
  min-width: 0;
  word-wrap: break-word;
}

.announcement-text :deep(a) {
  color: inherit;
  text-decoration: underline;
  font-weight: 500;
}

.announcement-text :deep(a:hover) {
  opacity: 0.8;
}

.announcement-close {
  flex-shrink: 0;
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  padding: 0.25rem;
  margin-left: 0.5rem;
  opacity: 0.6;
  transition: opacity 0.2s;
  color: inherit;
}

.announcement-close:hover {
  opacity: 1;
}

/* 类型样式 */
.type-info {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
  color: #1e40af;
}

.type-warning {
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: #92400e;
}

.type-success {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.2);
  color: #166534;
}

.type-error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #991b1b;
}

/* 过渡动画 */
.announcement-enter-active,
.announcement-leave-active {
  transition: all 0.3s ease;
}

.announcement-enter-from,
.announcement-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 暗色主题适配 */
@media (prefers-color-scheme: dark) {
  .type-info {
    background: rgba(59, 130, 246, 0.15);
    border-color: rgba(59, 130, 246, 0.3);
    color: #93c5fd;
  }

  .type-warning {
    background: rgba(245, 158, 11, 0.15);
    border-color: rgba(245, 158, 11, 0.3);
    color: #fcd34d;
  }

  .type-success {
    background: rgba(34, 197, 94, 0.15);
    border-color: rgba(34, 197, 94, 0.3);
    color: #86efac;
  }

  .type-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #fca5a5;
  }
}
</style>
