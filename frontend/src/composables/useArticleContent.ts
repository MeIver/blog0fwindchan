// frontend\src\composables\useArticleContent.ts
import { computed } from 'vue'
import VueMarkdown from 'vue-markdown-render'
import { useSettingsStore } from '@/views/stores/useSettingsStore'

export interface MarkdownOptions {
  linkify: boolean
  typographer: boolean
  html: boolean
  breaks?: boolean
  highlight?: (str: string, lang: string) => string
}

export { VueMarkdown }

export function useArticleContent() {
  const settingsStore = useSettingsStore()

  const isDarkTheme = computed(() => settingsStore.theme.isDark)

  // Markdown渲染配置
  const markdownOptions: MarkdownOptions = {
    linkify: true,
    typographer: true,
    html: true,
  }

  // 格式化日期
  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    // 尝试解析日期，防止无效日期报错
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
