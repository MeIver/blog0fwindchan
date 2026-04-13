// frontend/src/views/stores/themeStore.ts
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

// --- 1. 类型定义 ---

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface ThemeSettings {
  mode: ThemeMode
  followSystem: boolean
  transitionDuration: number
}

// --- 2. 默认设置常量 ---

const defaultThemeSettings: ThemeSettings = {
  mode: 'light',
  followSystem: true,
  transitionDuration: 500,
}

const STORAGE_KEY = 'blog_theme_settings'

// --- 3. Store 定义 ---

export const useThemeStore = defineStore('theme', () => {
  // === State ===
  const mode = ref<ThemeMode>(defaultThemeSettings.mode)
  const followSystem = ref(defaultThemeSettings.followSystem)
  const transitionDuration = ref(defaultThemeSettings.transitionDuration)
  const systemPrefersDark = ref(false)

  // === Getters ===
  const isDarkTheme = computed(() => {
    if (followSystem.value) {
      return systemPrefersDark.value
    }
    return mode.value === 'dark'
  })

  const currentThemeLabel = computed(() => {
    if (followSystem.value) {
      return systemPrefersDark.value ? '暗色(跟随系统)' : '亮色(跟随系统)'
    }
    return mode.value === 'dark' ? '暗色主题' : '亮色主题'
  })

  const themeIcon = computed(() => {
    if (followSystem.value) {
      return 'fa-desktop'
    }
    return isDarkTheme.value ? 'fa-sun' : 'fa-moon'
  })

  // === Actions ===

  /**
   * 设置主题模式
   */
  function setTheme(newMode: ThemeMode) {
    mode.value = newMode
    followSystem.value = false
    saveToLocalStorage()
  }

  /**
   * 切换明暗主题
   */
  function toggleTheme() {
    if (followSystem.value) {
      // 如果当前是跟随系统，则切换到与系统相反的模式
      mode.value = systemPrefersDark.value ? 'light' : 'dark'
      followSystem.value = false
    } else {
      mode.value = mode.value === 'dark' ? 'light' : 'dark'
    }
    saveToLocalStorage()
  }

  /**
   * 设置是否跟随系统主题
   */
  function setFollowSystem(value: boolean) {
    followSystem.value = value
    saveToLocalStorage()
  }

  /**
   * 切换跟随系统设置
   */
  function toggleFollowSystem() {
    followSystem.value = !followSystem.value
    saveToLocalStorage()
  }

  /**
   * 监听系统主题变化
   */
  function initSystemThemeListener() {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemPrefersDark.value = mediaQuery.matches

    // 监听系统主题变化
    const handleChange = (e: MediaQueryListEvent) => {
      systemPrefersDark.value = e.matches
    }

    mediaQuery.addEventListener('change', handleChange)

    // 返回清理函数
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }

  /**
   * 持久化到 localStorage
   */
  function saveToLocalStorage() {
    const settings: ThemeSettings = {
      mode: mode.value,
      followSystem: followSystem.value,
      transitionDuration: transitionDuration.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }

  /**
   * 从 localStorage 加载设置
   */
  function loadSettings() {
    if (typeof window === 'undefined') return

    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        mode.value = parsed.mode || defaultThemeSettings.mode
        followSystem.value = parsed.followSystem ?? defaultThemeSettings.followSystem
        transitionDuration.value = parsed.transitionDuration || defaultThemeSettings.transitionDuration
      } catch (e) {
        console.error('加载主题设置失败，使用默认设置', e)
      }
    }

    // 初始化系统主题监听
    initSystemThemeListener()
  }

  /**
   * 重置为默认设置
   */
  function resetSettings() {
    mode.value = defaultThemeSettings.mode
    followSystem.value = defaultThemeSettings.followSystem
    transitionDuration.value = defaultThemeSettings.transitionDuration
    saveToLocalStorage()
  }

  // === 初始化 ===
  loadSettings()

  // 监听主题变化，自动应用到 document
  watch(isDarkTheme, (dark) => {
    if (typeof document !== 'undefined') {
      const html = document.documentElement
      if (dark) {
        html.classList.add('dark-theme')
      } else {
        html.classList.remove('dark-theme')
      }
    }
  }, { immediate: true })

  return {
    // State
    mode,
    followSystem,
    transitionDuration,
    systemPrefersDark,
    // Getters
    isDarkTheme,
    currentThemeLabel,
    themeIcon,
    // Actions
    setTheme,
    toggleTheme,
    setFollowSystem,
    toggleFollowSystem,
    loadSettings,
    resetSettings,
    initSystemThemeListener,
  }
})
