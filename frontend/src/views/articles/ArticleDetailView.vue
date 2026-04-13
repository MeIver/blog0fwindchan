<!-- frontend\src\views\articles\ArticleDetailView.vue -->
<template>
  <div class="article-view-container">
    <!-- 阅读进度恢复提示 -->
    <Transition name="slide-down">
      <div v-if="showRestorePrompt" class="restore-prompt glass-container">
        <div class="restore-content">
          <i class="fas fa-bookmark"></i>
          <span>上次读到 {{ savedProgressPercent }}%，是否继续阅读？</span>
        </div>
        <div class="restore-actions">
          <button class="restore-btn confirm" @click="handleConfirmRestore">
            <i class="fas fa-check"></i> 继续
          </button>
          <button class="restore-btn cancel" @click="handleCancelRestore">
            <i class="fas fa-times"></i> 从头开始
          </button>
        </div>
      </div>
    </Transition>

    <!-- 顶部标题栏区域 -->
    <div class="page-header">
      <div class="back-area" @click="$router.back()">
        <i class="fas fa-arrow-left"></i>
      </div>
      <h2 class="page-title">
        {{ article?.title }}
        <span v-if="articleStore.error" class="error-message">
          {{ articleStore.error }}
        </span>
      </h2>
    </div>

    <!-- 文章主体与信息展示区域 -->
    <div class="story-view">
      <!-- 元数据信息栏 -->
      <div v-if="article" class="article-info">
        <div class="info-item">
          <i class="fas fa-calendar-alt"></i>
          <span>{{ formatDate(article.date) }}</span>
        </div>
        <div class="info-item">
          <i class="fas fa-file-word"></i>
          <span>约 {{ estimateWords }} 字</span>
        </div>
        <!-- 展示经过 Pretext 引擎精确测算的视觉行数 (仅在测算完成后显示) -->
        <div class="info-item" v-if="exactLineCount > 0">
          <i class="fas fa-align-left"></i>
          <span>排版共 {{ exactLineCount }} 行</span>
        </div>
        <!-- 展示基于字数估算的预计阅读时间 -->
        <div class="info-item">
          <i class="fas fa-coffee"></i>
          <span>阅读约 {{ readingTime }} 分钟</span>
        </div>
      </div>

      <!-- 核心内容渲染区：挂载高性能打字机组件 -->
      <div v-if="article" class="article-content markdown-content" @click="handleContentClick">
        <!-- 监听 update:lineCount 事件，接收底部引擎抛出的精准行数 -->
        <ContentTypeWriter
          :content="article.content || ''"
          :markdown-options="markdownOptions"
          :is-dark-theme="isDarkTheme"
          v-bind="settingsStore.typeWriter"
          @update:lineCount="updateLineCount"
        />
      </div>

      <!-- 加载状态占位符 -->
      <div v-else class="loading-wrapper glass-container">
        <i class="fas fa-circle-notch fa-spin"></i>
        <span>正在加载文章...</span>
      </div>
    </div>

    <!-- 底部：上一篇/下一篇 导航栏 -->
    <ArticleNavigation
      :prev-article="prevArticle"
      :next-article="nextArticle"
      :back-route-name="type === 'frontend' ? 'FrontEnd' : type === 'topics' ? 'Topics' : 'Novels'"
      :current-category="type"
    />
    <ArticleTocPet :toc-items="articleToc" />
  </div>
</template>

<script setup lang="ts">
import { useArticleNavigation } from '@/composables/useArticleNavigation'
import { computed, nextTick, watch, onMounted, onUnmounted, ref } from 'vue'
import { useReadingProgress } from '@/composables/useReadingProgress'
import { useArticleContent } from '@/composables/useArticleContent'
import { useSettingsStore } from '@/views/stores/useSettingsStore'
import { useCodeHighlight } from '@/composables/useCodeHighlight'
import { useArticleStore } from '@/views/stores/articleStore'
import { useArticleInfo } from '@/composables/useArticleInfo'
import { useReadingProgressStore } from '@/views/stores/readingProgressStore'
import { useToast } from '@/composables/useToast'
import { useRoute } from 'vue-router'

import ContentTypeWriter from '@/components/common/ContentTypeWriter.vue'
import ArticleNavigation from '@/components/ArticleNavigation.vue'
import ArticleTocPet from '@/components/common/ArticleTocPet.vue'

import '@/styles/correctContentMargin.css'
import '@/styles/articleContent.css'
import '@/styles/articleInfo.css'
import '@/styles/pageHeader.css'
import '@/styles/codeBlock.css'

const settingsStore = useSettingsStore()
const route = useRoute()
const articleStore = useArticleStore()
const progressStore = useReadingProgressStore()

const { notify } = useToast()

const { isDarkTheme, formatDate, markdownOptions: baseMarkdownOptions } = useArticleContent()

const { globalProgress, isTypingMode, showProgress } = useReadingProgress()

const { codeHighlightOptions } = useCodeHighlight()

const markdownOptions = {
  ...baseMarkdownOptions,
  ...codeHighlightOptions,
}

const type = computed(() => {
  if (route.path.includes('/articles/topics/')) return 'topics'
  if (route.path.includes('/articles/novels/')) return 'novels'
  return 'frontend'
})

const article = computed(() => articleStore.currentArticle)
const articleContent = computed(() => article.value?.content || '')

const { estimateWords, exactLineCount, readingTime, articleToc, updateLineCount } =
  useArticleInfo(articleContent)

const currentId = computed(() => route.params.id as string)
const articles = computed(() => articleStore.getArticleList(type.value) || [])
const { prevArticle, nextArticle } = useArticleNavigation({
  articles,
  currentId,
})

const showRestorePrompt = ref(false)
const savedProgressPercent = ref(0)
const savedScrollPosition = ref(0)

const SAVE_INTERVAL = 2000
let saveTimer: number | null = null
let lastSavedPosition = 0

const handleReadingScroll = () => {
  if (isTypingMode.value) return

  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight

  if (docHeight > 0) {
    globalProgress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
  } else {
    globalProgress.value = 100
  }
}

const saveReadingProgress = () => {
  const articleId = route.params.id as string
  if (!articleId) return

  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 100

  if (Math.abs(scrollTop - lastSavedPosition) > 100) {
    progressStore.updateProgress(articleId, scrollTop, progress)
    lastSavedPosition = scrollTop
  }
}

const checkReadingProgress = () => {
  const articleId = route.params.id as string
  if (!articleId) return

  const saved = progressStore.getProgress(articleId)
  if (saved && saved.progress > 5 && saved.progress < 95) {
    savedProgressPercent.value = Math.round(saved.progress)
    savedScrollPosition.value = saved.scrollPosition
    showRestorePrompt.value = true
  }
}

const handleConfirmRestore = () => {
  showRestorePrompt.value = false

  const maxAttempts = 10
  let attempts = 0

  const tryRestore = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight

    if (docHeight >= savedScrollPosition.value || attempts >= maxAttempts) {
      window.scrollTo({
        top: Math.min(savedScrollPosition.value, docHeight),
        behavior: 'smooth',
      })
      notify({
        message: '已恢复到上次阅读位置~',
        type: 'success',
      })
    } else {
      attempts++
      requestAnimationFrame(tryRestore)
    }
  }

  setTimeout(tryRestore, 100)
}

const handleCancelRestore = () => {
  showRestorePrompt.value = false
  const articleId = route.params.id as string
  if (articleId) {
    progressStore.clearProgress(articleId)
  }
}

const handleContentClick = async (e: MouseEvent) => {
  const target = e.target as HTMLElement
  const copyBtn = target.closest('.code-copy-btn') as HTMLButtonElement
  if (!copyBtn) return

  const rawCode = decodeURIComponent(copyBtn.dataset.code || '')

  try {
    await navigator.clipboard.writeText(rawCode)

    copyBtn.classList.add('copied')

    setTimeout(() => {
      copyBtn.classList.remove('copied')
    }, 2000)

    notify({
      type: 'success',
      message: '复制成功Ovo！',
    })
  } catch (err) {
    notify({
      type: 'error',
      title: '复制失败！QAQ',
      message: `${err}`,
    })
  }
}

onMounted(async () => {
  progressStore.init()

  await articleStore.fetchArticleIndex()

  if (typeof route.params.id === 'string') {
    await articleStore.fetchArticle(type.value, route.params.id as string)

    if (article.value) {
      setTimeout(() => {
        checkReadingProgress()
      }, 500)
    }
  }

  showProgress.value = true
  window.addEventListener('scroll', handleReadingScroll, { passive: true })

  saveTimer = window.setInterval(saveReadingProgress, SAVE_INTERVAL)
})

onUnmounted(() => {
  showProgress.value = false
  window.removeEventListener('scroll', handleReadingScroll)

  if (saveTimer) {
    clearInterval(saveTimer)
    saveTimer = null
  }

  saveReadingProgress()
})

watch(
  () => route.params.id,
  async (id) => {
    if (typeof id === 'string') {
      showRestorePrompt.value = false

      if (!(articleStore.getArticleList(type.value) || []).length) {
        await articleStore.fetchArticleIndex()
      }

      await articleStore.fetchArticle(type.value, id)

      if (article.value) {
        lastSavedPosition = 0
        setTimeout(() => {
          checkReadingProgress()
        }, 500)
      }
    }
  },
  { immediate: false },
)

watch(
  articleToc,
  async (newToc) => {
    await nextTick()

    const contentDom = document.querySelector('.markdown-content')
    if (!contentDom) return

    const headings = contentDom.querySelectorAll('h1, h2, h3, h4, h5, h6')

    headings.forEach((heading, index) => {
      if (newToc[index]) {
        heading.id = newToc[index].id
      }
    })
  },
  { immediate: true, deep: true },
)
</script>

<style scoped>
.restore-prompt {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  animation: slideDown 0.3s ease;
}

.restore-content {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.restore-content i {
  color: var(--accent-color);
  font-size: 1.2rem;
}

.restore-content span {
  font-size: 0.95rem;
}

.restore-actions {
  display: flex;
  gap: 0.5rem;
}

.restore-btn {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.restore-btn.confirm {
  background: var(--accent-color);
  color: white;
}

.restore-btn.confirm:hover {
  background: #0056b3;
}

.restore-btn.cancel {
  background: rgba(0, 0, 0, 0.1);
  color: inherit;
}

.restore-btn.cancel:hover {
  background: rgba(0, 0, 0, 0.2);
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.dark-theme .restore-btn.cancel {
  background: rgba(255, 255, 255, 0.1);
}

.dark-theme .restore-btn.cancel:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
