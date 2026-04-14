<template>
  <div class="moments-container">
    <div v-if="loading" class="loading-state">
      <i class="fas fa-circle-notch fa-spin"></i>
      <span>加载碎碎念中...</span>
    </div>
    
    <div v-else-if="moments.length === 0" class="empty-state">
      <i class="fas fa-feather-alt"></i>
      <span>还没有碎碎念呢~</span>
    </div>
    
    <div v-else class="moments-timeline">
      <div
        v-for="moment in moments"
        :key="moment.id"
        class="moment-card glass-container"
      >
        <div class="moment-header">
          <div class="moment-avatar">
            <img :src="avatarUrl" alt="avatar" />
          </div>
          <div class="moment-meta">
            <span class="moment-author">Wind Chan</span>
            <span class="moment-time">{{ formatTime(moment.created_at) }}</span>
          </div>
          <div v-if="moment.mood" class="moment-mood">{{ moment.mood }}</div>
        </div>
        
        <div class="moment-content">{{ moment.content }}</div>
        
        <div v-if="moment.images && moment.images.length > 0" class="moment-images">
          <div
            v-for="(img, idx) in moment.images"
            :key="idx"
            class="moment-image"
            @click="previewImage(img)"
          >
            <LazyImage
              :src="img"
              alt="moment image"
              className="img-fluid"
              :containerStyle="{ width: '100%', height: '100%' }"
            />
          </div>
        </div>
        
        <div v-if="moment.location" class="moment-location">
          <i class="fas fa-map-marker-alt"></i>
          {{ moment.location }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useMomentStore } from '@/views/stores/socialStore'
import LazyImage from '@/components/common/LazyImage.vue'

const momentStore = useMomentStore()

const avatarUrl = '/assets/images/logo.webp'

const moments = computed(() => momentStore.moments)
const loading = computed(() => momentStore.loading)

const formatTime = (dateStr: string) => {
  const date = new Date(dateStr)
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
    month: 'short',
    day: 'numeric',
  })
}

const previewImage = (src: string) => {
  window.open(src, '_blank')
}

onMounted(() => {
  momentStore.fetchMoments()
})
</script>

<style scoped>
.moments-container {
  width: 100%;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: var(--text-color-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-state i,
.empty-state i {
  font-size: 2.5rem;
  opacity: 0.5;
}

.moments-timeline {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.moment-card {
  padding: 1.5rem;
  border-radius: 12px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.moment-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.moment-header {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.moment-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--accent-color);
  flex-shrink: 0;
}

.moment-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.moment-meta {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.moment-author {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--accent-color);
}

.moment-time {
  font-size: 0.8rem;
  color: var(--text-color-secondary);
  opacity: 0.7;
}

.moment-mood {
  margin-left: auto;
  padding: 0.3rem 0.8rem;
  background: rgba(0, 119, 255, 0.1);
  color: var(--accent-color);
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.moment-content {
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-color);
  white-space: pre-wrap;
  word-break: break-word;
}

.moment-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
  margin-top: 1rem;
}

.moment-image {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.moment-image:hover {
  transform: scale(1.02);
}

.moment-location {
  margin-top: 0.8rem;
  font-size: 0.85rem;
  color: var(--text-color-secondary);
  opacity: 0.8;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

@media (max-width: 768px) {
  .moment-card {
    padding: 1rem;
  }

  .moment-images {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
