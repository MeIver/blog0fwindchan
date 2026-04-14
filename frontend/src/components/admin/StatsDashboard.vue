<!-- src/components/admin/StatsDashboard.vue -->
<template>
  <div class="stats-dashboard">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon articles">
          <i class="fas fa-file-alt"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ loading ? '-' : stats.articleCount }}</span>
          <span class="stat-label">文章总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon comments">
          <i class="fas fa-comments"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ loading ? '-' : stats.commentCount }}</span>
          <span class="stat-label">评论总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon visits">
          <i class="fas fa-eye"></i>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ loading ? '-' : formatNumber(stats.totalVisits) }}</span>
          <span class="stat-label">总访问量</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useStatsStore } from '@/views/stores/statsStore'
import { storeToRefs } from 'pinia'

const statsStore = useStatsStore()
const { stats, loading } = storeToRefs(statsStore)

// 监听数据变化
watch(stats, (newVal) => {
  console.log('📊 StatsDashboard - stats changed:', newVal)
}, { deep: true })

watch(loading, (newVal) => {
  console.log('📊 StatsDashboard - loading changed:', newVal)
})

// 格式化数字，超过1000显示为k
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

onMounted(() => {
  console.log('📊 StatsDashboard - onMounted, fetching stats...')
  statsStore.fetchStats()
})
</script>

<style scoped>
.stats-dashboard {
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.dark-theme .stat-card {
  background: rgba(0, 0, 0, 0.6);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.dark-theme .stat-card:hover {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.stat-icon.articles {
  background: rgba(0, 119, 255, 0.1);
  color: #0077ff;
}

.dark-theme .stat-icon.articles {
  background: rgba(0, 119, 255, 0.2);
  color: #a0c8ff;
}

.stat-icon.comments {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.dark-theme .stat-icon.comments {
  background: rgba(67, 233, 123, 0.2);
  color: #6ef5a0;
}

.stat-icon.visits {
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
}

.dark-theme .stat-icon.visits {
  background: rgba(255, 107, 107, 0.2);
  color: #ff9999;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--text-color-primary);
  line-height: 1.2;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    font-size: 1.25rem;
  }

  .stat-value {
    font-size: 1.5rem;
  }
}
</style>
