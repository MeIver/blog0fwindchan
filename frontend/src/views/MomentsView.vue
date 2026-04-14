<!-- src/views/MomentsView.vue -->
<template>
  <div class="moments-page">
    <div class="page-header">
      <h1 class="page-title">
        <i class="fas fa-comment-dots"></i>
        碎碎念
      </h1>
      <p class="page-subtitle">记录生活中的点点滴滴...</p>
    </div>

    <div v-if="momentStore.loading" class="loading-container">
      <i class="fas fa-circle-notch fa-spin"></i>
      <span>加载中...</span>
    </div>

    <div v-else class="moments-list">
      <div
        v-for="moment in momentStore.moments"
        :key="moment.id"
        class="moment-card glass-container"
      >
        <div class="moment-header">
          <div class="moment-avatar">
            <i class="fas fa-user-circle"></i>
          </div>
          <div class="moment-info">
            <span class="moment-author">Wind Chan</span>
            <span class="moment-date">{{ moment.create_date }}</span>
          </div>
          <span v-if="moment.mood" class="moment-mood" :title="moment.mood">
            {{ getMoodEmoji(moment.mood) }}
          </span>
        </div>

        <div class="moment-content">
          {{ moment.content }}
        </div>

        <div v-if="moment.images && moment.images.length > 0" class="moment-images">
          <LazyImage
            v-for="(img, index) in moment.images"
            :key="index"
            :src="img"
            :alt="'moment image ' + index"
            className="moment-image"
            :containerStyle="{ width: '100%', height: '200px' }"
          />
        </div>

        <div class="moment-footer">
          <button class="like-btn" @click="handleLike(moment.id)">
            <i class="fas fa-heart"></i>
            <span>{{ moment.likes }}</span>
          </button>
        </div>
      </div>

      <div v-if="momentStore.moments.length === 0" class="empty-state">
        <i class="fas fa-feather-alt"></i>
        <p>还没有说说呢，敬请期待~</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useMomentStore } from '@/views/stores/momentStore'
import { useToast } from '@/composables/useToast'
import LazyImage from '@/components/common/LazyImage.vue'

const momentStore = useMomentStore()
const { notify } = useToast()

const moodEmojis: Record<string, string> = {
  happy: '😊',
  excited: '🎉',
  tired: '😴',
  sad: '😢',
  thinking: '🤔',
}

const getMoodEmoji = (mood: string) => moodEmojis[mood] || '😊'

const handleLike = async (id: number) => {
  try {
    await momentStore.likeMoment(id)
    notify({
      type: 'success',
      message: '点赞成功！',
    })
  } catch (e) {
    notify({
      type: 'error',
      message: '点赞失败',
    })
  }
}

onMounted(async () => {
  await momentStore.fetchMoments()
})
</script>

<style scoped>
.moments-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  color: var(--accent-color);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.page-subtitle {
  font-size: 1.1rem;
  opacity: 0.7;
}

.loading-container {
  text-align: center;
  padding: 3rem;
  font-size: 1.2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: var(--accent-color);
}

.moments-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.moment-card {
  padding: 2rem;
  position: relative;
}

.moment-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.moment-avatar {
  font-size: 2.5rem;
  color: var(--accent-color);
  opacity: 0.8;
}

.moment-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.moment-author {
  font-weight: 600;
  font-size: 1.1rem;
}

.moment-date {
  font-size: 0.85rem;
  opacity: 0.6;
}

.moment-mood {
  font-size: 1.5rem;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.moment-content {
  font-size: 1.1rem;
  line-height: 1.8;
  margin-bottom: 1.5rem;
  white-space: pre-wrap;
}

.moment-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.moment-image {
  border-radius: 8px;
  overflow: hidden;
  object-fit: cover;
}

.moment-footer {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1rem;
}

.like-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  color: inherit;
  transition: all 0.3s ease;
}

.like-btn:hover {
  background: #ff4757;
  color: white;
  transform: scale(1.05);
}

.like-btn i {
  transition: transform 0.3s ease;
}

.like-btn:hover i {
  transform: scale(1.2);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-color);
  opacity: 0.6;
}

.empty-state i {
  font-size: 4rem;
  margin-bottom: 1rem;
  color: var(--accent-color);
  opacity: 0.5;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 2rem;
  }

  .moment-card {
    padding: 1.5rem;
  }

  .moment-images {
    grid-template-columns: 1fr;
  }
}
</style>
