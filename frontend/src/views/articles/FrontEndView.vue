<template>
  <div class="story-view-container">
    <div class="page-header">
      <div class="back-area" @click="$router.push({ name: 'Articles' })">
        <i class="fas fa-arrow-left"></i>
      </div>
      <h2 class="page-title">网站开发笔记</h2>
    </div>
    <div class="story-view">
      <!-- 搜索栏重新进行了封装 -->
      <FilterBar
        v-model:searchText="searchText"
        :sort-button="sortButton"
        placeholder="搜索文章..."
      />

      <!-- 标签筛选 -->
      <div v-if="articleStore.allTags.length > 0" class="tag-filter">
        <span class="filter-label">
          <i class="fas fa-filter"></i>
          标签筛选：
        </span>
        <div class="tag-list">
          <span
            class="tag-chip"
            :class="{ active: !selectedTag }"
            @click="selectedTag = null"
          >
            全部
          </span>
          <span
            v-for="tag in articleStore.allTags"
            :key="tag.id"
            class="tag-chip"
            :class="{ active: selectedTag === tag.slug }"
            @click="selectedTag = tag.slug"
          >
            {{ tag.name }}
          </span>
        </div>
      </div>

      <div v-if="articleStore.isLoading" class="loading-wrapper glass-container">
        <i class="fas fa-circle-notch fa-spin"></i>
        <span>加载中...</span>
      </div>

      <div v-else-if="articleStore.error" class="error-message">
        {{ articleStore.error }}
      </div>

      <div
        v-else
        class="chapter-list type-writer"
        v-type-writer="{
          mode: 'both',
          delay: 200,
          elementDelay: 200,
          textDelay: 300,
        }"
      >
        <div
          v-for="article in filteredItems"
          :key="article.id"
          class="chapter-item glass-container"
          @click="readArticle(article.id)"
        >
          <div class="chapter-info">
            <span class="chapter-date">{{ formatDate(article.date) }}</span>
            <h3>{{ article.title }}</h3>
            <div class="chapter-meta">
              <span v-if="article.view_count" class="meta-item">
                <i class="fas fa-eye"></i> {{ article.view_count }}
              </span>
              <span v-if="article.like_count" class="meta-item">
                <i class="fas fa-heart"></i> {{ article.like_count }}
              </span>
              <span v-if="article.tags && article.tags.length > 0" class="article-tag-list">
                <span v-for="tag in article.tags.slice(0, 3)" :key="tag.id" class="mini-tag">
                  {{ tag.name }}
                </span>
              </span>
            </div>
          </div>
          <i class="fas fa-chevron-right"></i>
        </div>
      </div>

      <!-- 分页组件以重新进行了封装 -->
      <PaginationControls v-if="pagination && pagination.totalPages > 1" :pagination="pagination" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useArticleContent } from '@/composables/useArticleContent'
import { useSettingsStore } from '@/views/stores/useSettingsStore'
import { useSearchAndSort } from '@/composables/useSearchAndSort'
import { vTypeWriter } from '@/directives/typeWriterDirective'
import { useArticleStore } from '@/views/stores/articleStore'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import PaginationControls from '@/components/common/PaginationControls.vue'
import FilterBar from '@/components/common/FilterBar.vue'

import '@/styles/correctContentMargin.css'
import '@/styles/pageHeader.css'
import '@/styles/typeWriter.css'
import '@/styles/storyCard.css'

const router = useRouter()
const route = useRoute()
const articleStore = useArticleStore()
const { formatDate } = useArticleContent()
const settingsStore = useSettingsStore()

const selectedTag = ref<string | null>(null)

// 前端文章列表
const articles = computed(() => {
  const list = articleStore.getArticleList('frontend') || []
  return list.map((article) => ({
    ...article,
    category: 'frontend' as const,
  }))
})

// 根据标签筛选文章
const tagFilteredArticles = computed(() => {
  if (!selectedTag.value) return articles.value

  return articles.value.filter(article =>
    article.tags?.some(tag => tag.slug === selectedTag.value)
  )
})

// 解构出 pagination
const { searchText, filteredItems, sortButton, pagination } = useSearchAndSort({
  items: tagFilteredArticles,
  searchFields: (article) => [article.title],
  sortType: 'date',
  sortBy: (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),

  // 这里使用了 computed，所以当 settingsStore 变化时，
  // useSearchAndSort 内部的 pageSize 也会变化，从而触发重新计算分页
  // 使用 articles 专属分页配置
  itemsPerPage: computed(() => settingsStore.pagination.articles),
})

// 组件挂载时，获取前端文章列表
onMounted(async () => {
  if (!(articleStore.getArticleList('frontend') || []).length) {
    await articleStore.fetchArticleIndex()
  }
  await articleStore.fetchAllTags()

  // 从URL读取标签筛选参数
  if (route.query.tag) {
    selectedTag.value = route.query.tag as string
  }
})

// 监听URL参数变化
watch(() => route.query.tag, (newTag) => {
  if (newTag) {
    selectedTag.value = newTag as string
  } else {
    selectedTag.value = null
  }
})

// 跳转到具体文章
const readArticle = (articleId: string) => {
  router.push({
    name: 'FrontEndArticle',
    params: { id: articleId },
  })
}
</script>

<style scoped>
.chapter-item::before {
  background: radial-gradient(circle at top right, rgba(70, 181, 255, 0.9), transparent);
}

.dark-theme .chapter-item::before {
  background: radial-gradient(circle at top right, rgba(6, 112, 218, 0.9), transparent);
}

.tag-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 16px;
  flex-wrap: wrap;
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.tag-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag-chip {
  padding: 4px 12px;
  background: rgba(100, 150, 255, 0.15);
  border-radius: 16px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-color);
}

.tag-chip:hover {
  background: rgba(100, 150, 255, 0.3);
}

.tag-chip.active {
  background: rgba(100, 150, 255, 0.5);
  font-weight: 500;
}

.chapter-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.article-tag-list {
  display: flex;
  gap: 6px;
}

.mini-tag {
  padding: 2px 8px;
  background: rgba(100, 150, 255, 0.15);
  border-radius: 12px;
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
