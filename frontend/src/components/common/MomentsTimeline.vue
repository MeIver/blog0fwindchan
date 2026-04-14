<!-- src/components/common/MomentsTimeline.vue -->
<template>
  <div class="moments-timeline">
    <div v-if="momentStore.loading && momentStore.moments.length === 0" class="moments-loading">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <div v-else-if="momentStore.moments.length === 0" class="moments-empty">
      <span class="empty-icon">📝</span>
      <p>还没有发布任何说说呢~</p>
    </div>

    <div v-else class="moments-list">
      <div
        v-for="moment in momentStore.moments"
        :key="moment.id"
        :class="['moment-card', { pinned: moment.is_pinned }]"
      >
        <!-- 置顶标识 -->
        <div v-if="moment.is_pinned" class="pin-badge">
          <i class="fas fa-thumbtack"></i>
          <span>置顶</span>
        </div>

        <!-- 内容 -->
        <div class="moment-content">
          <p class="moment-text">{{ moment.content }}</p>

          <!-- 图片网格 -->
          <div v-if="moment.images && moment.images.length > 0" class="moment-images">
            <div
              v-for="(img, index) in moment.images.slice(0, 9)"
              :key="index"
              class="moment-image-wrapper"
              :class="`grid-${Math.min(moment.images.length, 9)}`"
              @click="openImagePreview(moment.images, index)"
            >
              <img :src="img" loading="lazy" />
            </div>
            <div v-if="moment.images.length > 9" class="more-images">
              +{{ moment.images.length - 9 }}
            </div>
          </div>

          <!-- 标签 -->
          <div v-if="moment.tags && moment.tags.length > 0" class="moment-tags">
            <span v-for="tag in moment.tags" :key="tag" class="moment-tag">#{{ tag }}</span>
          </div>
        </div>

        <!-- 底部信息 -->
        <div class="moment-footer">
          <time class="moment-time" :datetime="moment.created_at">
            {{ formatTime(moment.created_at) }}
          </time>
        </div>
      </div>

      <!-- 加载更多 -->
      <div v-if="momentStore.pagination.has_next" class="load-more">
        <button
          class="load-more-btn"
          :disabled="momentStore.loading"
          @click="momentStore.loadMoreMoments()"
        >
          <span v-if="momentStore.loading">加载中...</span>
          <span v-else>加载更多</span>
        </button>
      </div>

      <div v-else-if="momentStore.moments.length > 0" class="moments-end">
        <span>—— 已经到底啦 ——</span>
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="previewVisible"
          class="image-preview-overlay"
          @click.self="closeImagePreview"
        >
          <div class="image-preview-container">
            <button class="preview-close" @click="closeImagePreview">
              <i class="fas fa-times"></i>
            </button>
            <button
              v-if="previewImages.length > 1"
              class="preview-nav prev"
              @click="prevImage"
            >
              <i class="fas fa-chevron-left"></i>
            </button>
            <img :src="previewImages[previewIndex]" class="preview-image" />
            <button
              v-if="previewImages.length > 1"
              class="preview-nav next"
              @click="nextImage"
            >
              <i class="fas fa-chevron-right"></i>
            </button>
            <div v-if="previewImages.length > 1" class="preview-counter">
              {{ previewIndex + 1 }} / {{ previewImages.length }}
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMomentStore } from '@/views/stores/momentStore'

const momentStore = useMomentStore()

// 图片预览相关
const previewVisible = ref(false)
const previewImages = ref<string[]>([])
const previewIndex = ref(0)

onMounted(() => {
  momentStore.fetchMoments(1, 10)
})

// 格式化时间
const formatTime = (timeStr: string): string => {
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  // 小于1分钟
  if (diff < 60000) {
    return '刚刚'
  }
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }
  // 小于24小时
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }
  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }

  // 超过7天显示具体日期
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

// 打开图片预览
const openImagePreview = (images: string[], index: number) => {
  previewImages.value = images
  previewIndex.value = index
  previewVisible.value = true
  document.body.style.overflow = 'hidden'
}

// 关闭图片预览
const closeImagePreview = () => {
  previewVisible.value = false
  document.body.style.overflow = ''
}

// 切换图片
const prevImage = () => {
  previewIndex.value = (previewIndex.value - 1 + previewImages.value.length) % previewImages.value.length
}

const nextImage = () => {
  previewIndex.value = (previewIndex.value + 1) % previewImages.value.length
}
</script>

<style scoped>
.moments-timeline {
  width: 100%;
}

/* 加载状态 */
.moments-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  gap: 1rem;
  color: var(--text-color-secondary);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: var(--accent-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 空状态 */
.moments-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: var(--text-color-secondary);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

/* 说说列表 */
.moments-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* 说说卡片 */
.moment-card {
  position: relative;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 16px;
  padding: 1.5rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.dark-theme .moment-card {
  background: rgba(0, 0, 0, 0.4);
  border-color: rgba(255, 255, 255, 0.1);
}

.moment-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.moment-card.pinned {
  border-left: 4px solid var(--accent-color);
}

/* 置顶标识 */
.pin-badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--accent-color);
  background: rgba(var(--accent-rgb, 99, 102, 241), 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
}

.pin-badge i {
  font-size: 0.7rem;
}

/* 内容 */
.moment-content {
  margin-bottom: 1rem;
}

.moment-text {
  margin: 0;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-color);
  white-space: pre-wrap;
  word-break: break-word;
}

/* 图片网格 */
.moment-images {
  display: grid;
  gap: 0.5rem;
  margin-top: 1rem;
  position: relative;
}

/* 根据图片数量调整网格布局 */
.moment-images:has(.grid-1) {
  grid-template-columns: 1fr;
}

.moment-images:has(.grid-2) {
  grid-template-columns: repeat(2, 1fr);
}

.moment-images:has(.grid-3) {
  grid-template-columns: repeat(3, 1fr);
}

.moment-images:has(.grid-4) {
  grid-template-columns: repeat(2, 1fr);
}

.moment-images:has(.grid-5),
.moment-images:has(.grid-6) {
  grid-template-columns: repeat(3, 1fr);
}

.moment-images:has(.grid-7),
.moment-images:has(.grid-8),
.moment-images:has(.grid-9) {
  grid-template-columns: repeat(3, 1fr);
}

.moment-image-wrapper {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.05);
}

.moment-image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.moment-image-wrapper:hover img {
  transform: scale(1.05);
}

/* 单张大图 */
.grid-1 {
  aspect-ratio: 16 / 9;
}

/* 更多图片提示 */
.more-images {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
}

/* 标签 */
.moment-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.moment-tag {
  font-size: 0.85rem;
  color: var(--accent-color);
  opacity: 0.8;
  transition: opacity 0.2s;
}

.moment-tag:hover {
  opacity: 1;
}

/* 底部信息 */
.moment-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .moment-footer {
  border-top-color: rgba(255, 255, 255, 0.05);
}

.moment-time {
  font-size: 0.8rem;
  color: var(--text-color-secondary);
}

/* 加载更多 */
.load-more {
  display: flex;
  justify-content: center;
  padding: 1.5rem;
}

.load-more-btn {
  padding: 0.75rem 2rem;
  background: rgba(var(--accent-rgb, 99, 102, 241), 0.1);
  border: 1px solid rgba(var(--accent-rgb, 99, 102, 241), 0.2);
  border-radius: 24px;
  color: var(--accent-color);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.load-more-btn:hover:not(:disabled) {
  background: rgba(var(--accent-rgb, 99, 102, 241), 0.2);
  transform: translateY(-2px);
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 到底提示 */
.moments-end {
  text-align: center;
  padding: 2rem;
  color: var(--text-color-secondary);
  font-size: 0.9rem;
}

/* 图片预览 */
.image-preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.image-preview-container {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.preview-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
}

.preview-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.preview-close:hover {
  opacity: 1;
}

.preview-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.preview-nav:hover {
  background: rgba(255, 255, 255, 0.3);
}

.preview-nav.prev {
  left: -60px;
}

.preview-nav.next {
  right: -60px;
}

.preview-counter {
  position: absolute;
  bottom: -30px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 0.9rem;
  opacity: 0.8;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .moment-card {
    padding: 1rem;
  }

  .preview-nav.prev {
    left: 10px;
  }

  .preview-nav.next {
    right: 10px;
  }
}
</style>
