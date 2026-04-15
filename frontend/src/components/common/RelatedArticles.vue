<template>
  <div class="related-articles glass-container">
    <h3 class="section-title">
      <i class="fas fa-link"></i>
      <span>相关推荐</span>
    </h3>
    
    <div v-if="isLoading" class="loading-state">
      <i class="fas fa-circle-notch fa-spin"></i>
    </div>
    
    <div v-else-if="articles.length > 0" class="articles-list">
      <router-link
        v-for="article in articles"
        :key="article.id"
        :to="getArticleLink(article.id)"
        class="article-item"
      >
        <span class="article-title">{{ article.title }}</span>
        <span class="article-date">{{ formatDate(article.date) }}</span>
      </router-link>
    </div>
    
    <div v-else class="empty-state">
      <i class="fas fa-inbox"></i>
      <span>暂无相关推荐</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useArticleStore } from '@/views/stores/articleStore'
import { useRoute } from 'vue-router'

interface Props {
  articleSlug?: string
}

const props = defineProps<Props>()

const articleStore = useArticleStore()
const route = useRoute()

const articles = computed(() => articleStore.relatedArticles)
const isLoading = computed(() => articleStore.isLoading)

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

const getArticleLink = (id: string) => {
  const type = route.path.includes('/topics/') ? 'topics' : route.path.includes('/novels/') ? 'novels' : 'frontend'
  return `/articles/${type}/${id}`
}

const loadRelatedArticles = async () => {
  const slug = props.articleSlug || (route.params.id as string)
  if (slug) {
    await articleStore.fetchRelatedArticles(slug)
  }
}

onMounted(() => {
  loadRelatedArticles()
})

watch(
  () => route.params.id,
  () => {
    loadRelatedArticles()
  }
)
</script>

<style scoped>
.related-articles {
  margin: 2rem 0;
  padding: 1.5rem;
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  color: var(--accent-color);
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.article-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s ease;
  text-decoration: none;
  color: inherit;
}

.article-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(4px);
}

.article-title {
  font-size: 0.95rem;
  font-weight: 500;
}

.article-date {
  font-size: 0.8rem;
  opacity: 0.6;
  white-space: nowrap;
  margin-left: 1rem;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  gap: 0.5rem;
  opacity: 0.5;
}

@media (max-width: 768px) {
  .article-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .article-date {
    margin-left: 0;
  }
}
</style>
