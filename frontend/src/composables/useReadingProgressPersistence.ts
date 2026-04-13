import { useReadingProgressStore } from '@/views/stores/readingProgressStore'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useThrottledScrollHandler } from './useThrottledScrollHandler'

const SAVE_INTERVAL = 2000
const RESTORE_THRESHOLD = 5

export function useReadingProgressPersistence() {
  const route = useRoute()
  const progressStore = useReadingProgressStore()

  const articleId = ref<string>('')
  const savedPosition = ref(0)
  const savedProgress = ref(0)
  const shouldRestore = ref(false)
  const isRestoring = ref(false)

  let saveTimer: number | null = null
  let lastSavedPosition = 0

  const isScrolling = ref(false)
  const { handleScroll: baseHandleScroll } = useThrottledScrollHandler(isScrolling)

  const getArticleId = (): string => {
    const pathParts = route.path.split('/')
    const categoryIndex = pathParts.indexOf('articles')
    if (categoryIndex !== -1 && pathParts.length > categoryIndex + 2) {
      return pathParts[categoryIndex + 2]
    }
    return ''
  }

  const calculateProgress = (): number => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    const docHeight = document.documentElement.scrollHeight - window.innerHeight

    if (docHeight <= 0) return 100
    return Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
  }

  const saveProgress = () => {
    if (!articleId.value || isRestoring.value) return

    const scrollTop = window.scrollY || document.documentElement.scrollTop
    const progress = calculateProgress()

    if (Math.abs(scrollTop - lastSavedPosition) > 50) {
      progressStore.updateProgress(articleId.value, scrollTop, progress)
      lastSavedPosition = scrollTop
    }
  }

  const handleScroll = () => {
    baseHandleScroll()
    if (!isRestoring.value) {
      saveProgress()
    }
  }

  const restoreProgress = (position: number) => {
    if (position <= 0) return

    isRestoring.value = true

    const maxAttempts = 10
    let attempts = 0

    const tryRestore = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight

      if (docHeight >= position || attempts >= maxAttempts) {
        window.scrollTo({
          top: Math.min(position, docHeight),
          behavior: 'smooth',
        })

        setTimeout(() => {
          isRestoring.value = false
        }, 500)
      } else {
        attempts++
        requestAnimationFrame(tryRestore)
      }
    }

    tryRestore()
  }

  const checkAndPromptRestore = (): boolean => {
    if (!articleId.value) return false

    const saved = progressStore.getProgress(articleId.value)
    if (!saved) return false

    const currentProgress = calculateProgress()

    if (saved.progress > currentProgress + RESTORE_THRESHOLD && saved.progress < 95) {
      savedPosition.value = saved.scrollPosition
      savedProgress.value = saved.progress
      shouldRestore.value = true
      return true
    }

    return false
  }

  const confirmRestore = () => {
    restoreProgress(savedPosition.value)
    shouldRestore.value = false
  }

  const cancelRestore = () => {
    shouldRestore.value = false
  }

  const startTracking = () => {
    articleId.value = getArticleId()

    if (!articleId.value) return

    progressStore.init()

    checkAndPromptRestore()

    window.addEventListener('scroll', handleScroll, { passive: true })

    saveTimer = window.setInterval(saveProgress, SAVE_INTERVAL)
  }

  const stopTracking = () => {
    if (saveTimer) {
      clearInterval(saveTimer)
      saveTimer = null
    }

    window.removeEventListener('scroll', handleScroll)

    if (articleId.value && !isRestoring.value) {
      saveProgress()
    }
  }

  watch(
    () => route.params.id,
    (newId, oldId) => {
      if (newId && newId !== oldId) {
        stopTracking()
        articleId.value = newId as string
        shouldRestore.value = false
        startTracking()
      }
    },
  )

  onMounted(() => {
    startTracking()
  })

  onUnmounted(() => {
    stopTracking()
  })

  return {
    articleId,
    savedPosition,
    savedProgress,
    shouldRestore,
    confirmRestore,
    cancelRestore,
    startTracking,
    stopTracking,
  }
}
