import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface ThemeSettings {
  mode: ThemeMode
  transitionDuration: number
}

const defaultThemeSettings: ThemeSettings = {
  mode: 'light',
  transitionDuration: 500,
}

const STORAGE_KEY = 'blog_theme_settings'

export const useThemeStore = defineStore('theme', () => {
  const settings = ref<ThemeSettings>({ ...defaultThemeSettings })
  const isDark = ref(false)
  const isSystemDark = ref(false)

  const getSystemTheme = (): boolean => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  const applyTheme = (dark: boolean) => {
    isDark.value = dark

    const root = document.documentElement
    const appRoot = document.getElementById('app-root')

    if (dark) {
      root.classList.add('dark-theme')
      if (appRoot) appRoot.classList.add('dark-theme')
    } else {
      root.classList.remove('dark-theme')
      if (appRoot) appRoot.classList.remove('dark-theme')
    }

    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }

  const updateTheme = () => {
    if (settings.value.mode === 'system') {
      applyTheme(isSystemDark.value)
    } else {
      applyTheme(settings.value.mode === 'dark')
    }
  }

  const setThemeMode = (mode: ThemeMode) => {
    settings.value.mode = mode
    updateTheme()
    saveToLocalStorage()
  }

  const toggleTheme = () => {
    if (settings.value.mode === 'system') {
      setThemeMode(isSystemDark.value ? 'light' : 'dark')
    } else {
      setThemeMode(settings.value.mode === 'light' ? 'dark' : 'light')
    }
  }

  const setTransitionDuration = (duration: number) => {
    settings.value.transitionDuration = Math.max(0, Math.min(1000, duration))
    saveToLocalStorage()
  }

  const saveToLocalStorage = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
  }

  const loadFromLocalStorage = () => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        settings.value = { ...defaultThemeSettings, ...parsed }
      } catch {
        settings.value = { ...defaultThemeSettings }
      }
    }
  }

  const setupSystemThemeListener = () => {
    if (typeof window === 'undefined') return

    isSystemDark.value = getSystemTheme()

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handler = (e: MediaQueryListEvent) => {
      isSystemDark.value = e.matches
      if (settings.value.mode === 'system') {
        updateTheme()
      }
    }

    mediaQuery.addEventListener('change', handler)

    return () => mediaQuery.removeEventListener('change', handler)
  }

  const init = () => {
    loadFromLocalStorage()
    isSystemDark.value = getSystemTheme()
    setupSystemThemeListener()
    updateTheme()
  }

  watch(
    () => settings.value.mode,
    () => {
      updateTheme()
    }
  )

  return {
    settings,
    isDark,
    isSystemDark,
    setThemeMode,
    toggleTheme,
    setTransitionDuration,
    init,
  }
})
