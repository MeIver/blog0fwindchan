<!-- src/components/common/AnnouncementBar.vue -->
<template>
  <Transition name="announcement-fade">
    <div v-if="announcementStore.announcements.length > 0" class="announcement-bar glass-container">
      <div class="announcement-icon">
        <font-awesome-icon :icon="['fas', 'bullhorn']" />
      </div>
      
      <div class="announcement-slider">
        <div
          v-for="(announcement, index) in announcementStore.announcements"
          :key="announcement.id"
          class="announcement-item"
          :class="{ 'is-active': currentIndex === index }"
        >
          <span class="announcement-content">{{ announcement.content }}</span>
          <span class="announcement-date">{{ announcement.create_date }}</span>
        </div>
      </div>

      <div class="announcement-nav">
        <button
          v-for="(_, index) in announcementStore.announcements"
          :key="index"
          class="nav-dot"
          :class="{ 'is-active': currentIndex === index }"
          @click="currentIndex = index"
        ></button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { useAnnouncementStore } from '@/views/stores/announcementStore'
import { ref, onMounted, onUnmounted } from 'vue'

const announcementStore = useAnnouncementStore()
const currentIndex = ref(0)
let autoPlayTimer: number | null = null

const startAutoPlay = () => {
  autoPlayTimer = window.setInterval(() => {
    if (announcementStore.announcements.length > 0) {
      currentIndex.value = (currentIndex.value + 1) % announcementStore.announcements.length
    }
  }, 5000)
}

const stopAutoPlay = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

onMounted(async () => {
  await announcementStore.fetchAnnouncements()
  if (announcementStore.announcements.length > 1) {
    startAutoPlay()
  }
})

onUnmounted(() => {
  stopAutoPlay()
})
</script>

<style scoped>
.announcement-bar {
  max-width: 1200px;
  margin: 0 auto 2rem;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
  overflow: hidden;
}

.announcement-icon {
  color: var(--accent-color);
  font-size: 1.2rem;
  flex-shrink: 0;
}

.announcement-slider {
  flex: 1;
  overflow: hidden;
  position: relative;
  height: 24px;
}

.announcement-item {
  position: absolute;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 1rem;
  opacity: 0;
  transform: translateY(100%);
  transition: all 0.5s ease;
}

.announcement-item.is-active {
  opacity: 1;
  transform: translateY(0);
}

.announcement-content {
  flex: 1;
}

.announcement-date {
  font-size: 0.85rem;
  opacity: 0.6;
  flex-shrink: 0;
}

.announcement-nav {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.nav-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.nav-dot.is-active {
  background: var(--accent-color);
  transform: scale(1.2);
}

.nav-dot:hover {
  background: var(--accent-color);
}

.announcement-fade-enter-active,
.announcement-fade-leave-active {
  transition: all 0.5s ease;
}

.announcement-fade-enter-from,
.announcement-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

@media (max-width: 768px) {
  .announcement-bar {
    margin: 0 1rem 1.5rem;
    flex-wrap: wrap;
  }

  .announcement-slider {
    flex: 1 1 100%;
    order: 3;
    margin-top: 0.5rem;
  }

  .announcement-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .announcement-date {
    font-size: 0.75rem;
  }
}
</style>
