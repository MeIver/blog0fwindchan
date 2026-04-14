// src/views/stores/themeStore.ts
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  // 主题状态
  const isDarkTheme = ref(false)
  const followSystem = ref(false)

  // 主题图标
  const themeIcon = computed(() => {
    if (followSystem.value) return 'fa-adjust'
    return isDarkTheme.value ? 'fa-moon' : 'fa-sun'
  })

  // 当前主题标签
  const currentThemeLabel = computed(() => {
    if (followSystem.value) return '跟随系统'
    return isDarkTheme.value ? '暗色主题' : '亮色主题'
  })

  // 切换主题
  const toggleTheme = () => {
    followSystem.value = false
    isDarkTheme.value = !isDarkTheme.value
    applyTheme()
    saveToLocalStorage()
  }

  // 切换跟随系统
  const toggleFollowSystem = () => {
    followSystem.value = !followSystem.value
    if (followSystem.value) {
      checkSystemTheme()
    }
    applyTheme()
    saveToLocalStorage()
  }

  // 应用主题
  const applyTheme = () => {
    const html = document.documentElement
    if (isDarkTheme.value) {
      html.classList.add('dark-theme')
    } else {
      html.classList.remove('dark-theme')
    }
  }

  // 检查系统主题
  const checkSystemTheme = () => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      isDarkTheme.value = true
    } else {
      isDarkTheme.value = false
    }
  }

  // 监听系统主题变化
  const initSystemThemeListener = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', (e) => {
      if (followSystem.value) {
        isDarkTheme.value = e.matches
        applyTheme()
      }
    })
  }

  // 保存到本地存储
  const saveToLocalStorage = () => {
    localStorage.setItem('theme_settings', JSON.stringify({
      isDarkTheme: isDarkTheme.value,
      followSystem: followSystem.value
    }))
  }

  // 从本地存储加载
  const loadFromLocalStorage = () => {
    const saved = localStorage.getItem('theme_settings')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        isDarkTheme.value = parsed.isDarkTheme ?? false
        followSystem.value = parsed.followSystem ?? false
      } catch {
        // 使用默认值
      }
    }
    applyTheme()
  }

  // 初始化
  const init = () => {
    loadFromLocalStorage()
    initSystemThemeListener()
    if (followSystem.value) {
      checkSystemTheme()
      applyTheme()
    }
  }

  return {
    isDarkTheme,
    followSystem,
    themeIcon,
    currentThemeLabel,
    toggleTheme,
    toggleFollowSystem,
    init
  }
})
