<!-- src/components/common/RssSubscribeButton.vue -->
<template>
  <a
    :href="rssUrl"
    target="_blank"
    rel="noopener noreferrer"
    class="rss-button"
    title="订阅 RSS"
  >
    <svg class="rss-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.24 7.2 20.4 6 20.4s-2.36-1.16-2.36-2.58.96-2.18 2.54-2.18zM2.4 9.6c5.3 0 9.6 4.3 9.6 9.6h3.2c0-7.06-5.74-12.8-12.8-12.8v3.2zm0 6.4c1.76 0 3.36.72 4.52 1.88l2.24-2.28C7.52 14.08 5.08 13.2 2.4 13.2v3.2z"/>
    </svg>
    <span class="rss-text">RSS</span>
  </a>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api'

const rssUrl = ref('/rss.xml')

onMounted(async () => {
  try {
    const response = await api.get('/rss/info')
    rssUrl.value = response.data.rss_url
  } catch {
    // 使用默认路径
    rssUrl.value = '/rss.xml'
  }
})
</script>

<style scoped>
.rss-button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #ff9800, #f57c00);
  color: white;
  text-decoration: none;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(255, 152, 0, 0.3);
}

.rss-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.4);
}

.rss-icon {
  width: 16px;
  height: 16px;
}

.rss-text {
  letter-spacing: 0.5px;
}
</style>
