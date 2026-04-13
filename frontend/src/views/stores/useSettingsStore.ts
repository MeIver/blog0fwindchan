// frontend/src/views/stores/useSettingsStore.ts
import { defineStore } from 'pinia'

// --- 1. 类型定义 ---

export type ThemeMode = 'light' | 'dark' | 'system'

// 主题设置
export interface ThemeSettings {
  mode: ThemeMode
  isDark: boolean
}

// 打字机效果设置
export interface TypeWriterSettings {
  speed: number // 帧间隔 (ms)，越小越快
  initialDelay: number // 页面加载后开始打字的延迟 (ms)
  chunkSize: number // 每次塞入的字符数 (个)
  enabled: boolean // 是否开启打字机效果
}

// 粒子效果设置接口
export interface ParticleSettings {
  enabled: boolean
  count: number
  baseSpeed: number
}

// 吐司弹窗设置接口
export interface ToastSettings {
  position: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-left'
  duration: number
}

// 分页设置
export interface PaginationSettings {
  articles: number
  friends: number
  gallery: number
  adminArticles: number
  adminFriends: number
  adminGallery: number
  adminPlans: number
  adminSponsors: number
}

// 首页布局模块
export type HomeSection = 'hero' | 'dynamic' | 'portal' | 'stats'

// 首页布局设置
export interface HomeLayoutSettings {
  sections: {
    [key in HomeSection]: {
      enabled: boolean
      order: number
    }
  }
  animationEnabled: boolean
}

// --- 2. 默认设置常量 ---

// 默认主题设置
const defaultThemeSettings: ThemeSettings = {
  mode: 'system',
  isDark: false,
}

// 默认打字机效果设置
const defaultTypeWriterSettings: TypeWriterSettings = {
  speed: 15,
  initialDelay: 600,
  chunkSize: 3,
  enabled: true,
}

// 默认粒子设置
const defaultParticleSettings: ParticleSettings = {
  enabled: true,
  count: 80,
  baseSpeed: 0.5,
}

// 默认吐司弹窗设置
const defaultToastSettings: ToastSettings = {
  position: 'bottom-right',
  duration: 4000,
}

// 默认分页设置
const defaultPaginationSettings: PaginationSettings = {
  articles: 6,
  friends: 16,
  gallery: 8,
  adminArticles: 10,
  adminFriends: 10,
  adminGallery: 8,
  adminPlans: 10,
  adminSponsors: 10,
}

// 默认首页布局设置
const defaultHomeLayoutSettings: HomeLayoutSettings = {
  sections: {
    hero: { enabled: true, order: 0 },
    dynamic: { enabled: true, order: 1 },
    portal: { enabled: true, order: 2 },
    stats: { enabled: true, order: 3 },
  },
  animationEnabled: true,
}

// 系统主题媒体查询
const systemThemeMediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)')

// --- 辅助函数（替代 Pinia 中不支持的 private methods）---
function applyThemeMode(store: { theme: ThemeSettings }, mode: ThemeMode) {
  if (mode === 'system') {
    store.theme.isDark = systemThemeMediaQuery?.matches ?? false
  } else {
    store.theme.isDark = mode === 'dark'
  }
  updateDOMTheme(store)
}

function updateDOMTheme(store: { theme: ThemeSettings }) {
  const root = document.documentElement
  const layouts = document.querySelectorAll('.main-layout')

  if (store.theme.isDark) {
    root.classList.add('dark-theme')
    layouts.forEach((el) => el.classList.add('dark-theme'))
  } else {
    root.classList.remove('dark-theme')
    layouts.forEach((el) => el.classList.remove('dark-theme'))
  }
}

function setupSystemThemeListener(store: { theme: ThemeSettings }) {
  if (systemThemeMediaQuery?.addEventListener) {
    systemThemeMediaQuery.addEventListener('change', (e) => {
      if (store.theme.mode === 'system') {
        store.theme.isDark = e.matches
        updateDOMTheme(store)
      }
    })
  }
}

// --- 3. Store 定义 ---

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: { ...defaultThemeSettings },
    typeWriter: { ...defaultTypeWriterSettings },
    particles: { ...defaultParticleSettings },
    pagination: { ...defaultPaginationSettings },
    toast: { ...defaultToastSettings },
    homeLayout: { ...defaultHomeLayoutSettings },
  }),

  actions: {
    // ... Theme Actions ...
    initTheme() {
      applyThemeMode(this, this.theme.mode)
      setupSystemThemeListener(this)
    },

    setThemeMode(mode: ThemeMode) {
      this.theme.mode = mode
      applyThemeMode(this, mode)
      this.saveToLocalStorage()
    },

    toggleTheme() {
      const newMode: ThemeMode = this.theme.isDark ? 'light' : 'dark'
      this.setThemeMode(newMode)
    },

    resetThemeSettings() {
      this.setThemeMode(defaultThemeSettings.mode)
    },

    // ... Home Layout Actions ...
    setHomeLayoutSettings(settings: Partial<HomeLayoutSettings>) {
      this.homeLayout = JSON.parse(JSON.stringify({ ...this.homeLayout, ...settings }))
      this.saveToLocalStorage()
    },

    toggleHomeSection(section: HomeSection) {
      this.homeLayout.sections[section].enabled = !this.homeLayout.sections[section].enabled
      this.saveToLocalStorage()
    },

    setSectionOrder(section: HomeSection, order: number) {
      this.homeLayout.sections[section].order = order
      this.saveToLocalStorage()
    },

    resetHomeLayoutSettings() {
      this.homeLayout = JSON.parse(JSON.stringify(defaultHomeLayoutSettings))
      this.saveToLocalStorage()
    },

    // ... TypeWriter Actions ...
    setTypeWriterSettings(settings: Partial<TypeWriterSettings>) {
      this.typeWriter = { ...this.typeWriter, ...settings }
      this.saveToLocalStorage()
    },
    resetTypeWriterSettings() {
      this.typeWriter = { ...defaultTypeWriterSettings }
      this.saveToLocalStorage()
    },

    // ... Particle Actions ...
    setParticleSettings(settings: Partial<ParticleSettings>) {
      this.particles = { ...this.particles, ...settings }
      this.saveToLocalStorage()
    },
    resetParticleSettings() {
      this.particles = { ...defaultParticleSettings }
      this.saveToLocalStorage()
    },

    // ... Pagination Actions ...
    setPaginationSettings(settings: Partial<PaginationSettings>) {
      this.pagination = { ...this.pagination, ...settings }
      this.saveToLocalStorage()
    },
    resetPaginationSettings() {
      this.pagination = { ...defaultPaginationSettings }
      this.saveToLocalStorage()
    },

    // ... Toast Actions ...
    setToastSettings(settings: Partial<ToastSettings>) {
      this.toast = { ...this.toast, ...settings }
      this.saveToLocalStorage()
    },
    resetToastSettings() {
      this.toast = { ...defaultToastSettings }
      this.saveToLocalStorage()
    },

    // --- 持久化逻辑 ---
    saveToLocalStorage() {
      const settingsToSave = {
        theme: { mode: this.theme.mode },
        typeWriter: this.typeWriter,
        particles: this.particles,
        pagination: this.pagination,
        toast: this.toast,
        homeLayout: this.homeLayout,
      }
      localStorage.setItem('blog_settings', JSON.stringify(settingsToSave))
    },

    loadSettings() {
      const saved = localStorage.getItem('blog_settings')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed.theme?.mode) this.setThemeMode(parsed.theme.mode)
          if (parsed.typeWriter)
            this.typeWriter = { ...defaultTypeWriterSettings, ...parsed.typeWriter }
          if (parsed.particles) this.particles = { ...defaultParticleSettings, ...parsed.particles }
          if (parsed.pagination)
            this.pagination = { ...defaultPaginationSettings, ...parsed.pagination }
          if (parsed.toast) this.toast = { ...defaultToastSettings, ...parsed.toast }
          if (parsed.homeLayout)
            this.homeLayout = { ...defaultHomeLayoutSettings, ...parsed.homeLayout }
        } catch (e) {
          console.error('读取设置失败，已重置为默认', e)
        }
      } else {
        this.initTheme()
      }
    },
  },
})
