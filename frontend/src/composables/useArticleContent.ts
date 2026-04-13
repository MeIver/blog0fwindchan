// frontend\src\composables\useArticleContent.ts
import { ref, onMounted, onUnmounted } from 'vue'
import VueMarkdown from 'vue-markdown-render'
import { useThemeStore } from '@/views/stores/themeStore'

export interface MarkdownOptions {
  linkify: boolean
  typographer: boolean
  html: boolean
  breaks?: boolean
  highlight?: (str: string, lang: string) => string
}

export { VueMarkdown }

export function useArticleContent() {
  const themeStore = useThemeStore()
  const isDarkTheme = ref(false)

  const markdownOptions: MarkdownOptions = {
    linkify: true,
    typographer: true,
    html: true,
  }

  onMounted(() => {
    isDarkTheme.value = themeStore.isDark

    const unwatch = themeStore.$subscribe((mutation, state) => {
      isDarkTheme.value = state.isDark
    })

    onUnmounted(() => {
      unwatch()
    })
  })

  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString

    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return {
    isDarkTheme,
    markdownOptions,
    formatDate,
    VueMarkdown,
  }
}
