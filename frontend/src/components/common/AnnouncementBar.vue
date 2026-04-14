<template>
  <transition name="slide-down">
    <div v-if="visibleAnnouncements.length > 0" class="announcement-bar">
      <div class="announcement-container">
        <div class="announcement-icon">
          <i :class="currentIcon"></i>
        </div>
        <div class="announcement-content">
          <div class="announcement-title">{{ currentAnnouncement.title }}</div>
          <div class="announcement-text" v-html="renderedContent"></div>
        </div>
        <div class="announcement-nav">
          <span class="announcement-counter">{{ currentIndex + 1 }} / {{ visibleAnnouncements.length }}</span>
          <button v-if="visibleAnnouncements.length > 1" class="nav-btn" @click="prev">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button v-if="visibleAnnouncements.length > 1" class="nav-btn" @click="next">
            <i class="fas fa-chevron-right"></i>
          </button>
          <button class="close-btn" @click="dismiss">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useAnnouncementStore } from '@/views/stores/socialStore'

const announcementStore = useAnnouncementStore()
const currentIndex = ref(0)
const dismissed = ref(false)

const visibleAnnouncements = computed(() => {
  if (dismissed.value) return []
  return announcementStore.announcements.filter((a) => a.is_active)
})

const currentAnnouncement = computed(() => {
  return visibleAnnouncements.value[currentIndex.value] || { title: '', content: '', type: 'info' }
})

const currentIcon = computed(() => {
  const icons: Record<string, string> = {
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle',
    success: 'fas fa-check-circle',
    error: 'fas fa-times-circle',
  }
  return icons[currentAnnouncement.value.type] || icons.info
})

const renderedContent = computed(() => {
  const content = currentAnnouncement.value.content
  return content.replace(/\n/g, '<br>')
})

const prev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  } else {
    currentIndex.value = visibleAnnouncements.value.length - 1
  }
}

const next = () => {
  if (currentIndex.value < visibleAnnouncements.value.length - 1) {
    currentIndex.value++
  } else {
    currentIndex.value = 0
  }
}

const dismiss = () => {
  dismissed.value = true
}

onMounted(() => {
  announcementStore.fetchAnnouncements()
})
</script>

<style scoped>
.announcement-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: linear-gradient(135deg, rgba(0, 119, 255, 0.95), rgba(0, 86, 204, 0.95));
  color: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
}

.dark-theme .announcement-bar {
  background: linear-gradient(135deg, rgba(0, 102, 219, 0.95), rgba(0, 68, 170, 0.95));
}

.announcement-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.8rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.announcement-icon {
  font-size: 1.4rem;
  opacity: 0.9;
  flex-shrink: 0;
}

.announcement-content {
  flex: 1;
  min-width: 0;
}

.announcement-title {
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.2rem;
}

.announcement-text {
  font-size: 0.85rem;
  opacity: 0.9;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.announcement-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.announcement-counter {
  font-size: 0.75rem;
  opacity: 0.7;
  margin-right: 0.5rem;
}

.nav-btn,
.close-btn {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.nav-btn:hover,
.close-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

@media (max-width: 768px) {
  .announcement-container {
    padding: 0.6rem 1rem;
    flex-wrap: wrap;
  }

  .announcement-text {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .announcement-counter {
    display: none;
  }
}
</style>
