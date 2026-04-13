<!-- frontend\src\components\common\LazyImage.vue -->
<template>
  <div class="lazy-image-container" ref="containerRef" :style="containerStyle">
    <!-- LQIP 低质量占位图 -->
    <div
      v-if="lqip && !isLoaded"
      class="lqip-placeholder"
      :style="{ backgroundImage: `url(${lqip})` }"
    ></div>

    <!-- 主图片 -->
    <img
      :src="currentSrc"
      :alt="alt"
      :class="[className, { loaded: isLoaded, 'fade-in': isLoaded }]"
      @load="onLoad"
      @error="onError"
    />

    <!-- 加载中状态 -->
    <div v-if="!isLoaded && !hasError" class="loading-placeholder">
      <div class="loading-spinner">
        <i class="fas fa-circle-notch fa-spin"></i>
      </div>
    </div>

    <!-- 加载失败状态 -->
    <div v-if="hasError" class="error-placeholder">
      <i class="fas fa-image"></i>
      <span>加载中喵</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import type { CSSProperties } from 'vue'

// 检测 WebP 支持
const checkWebPSupport = async (): Promise<boolean> => {
  return new Promise((resolve) => {
    const webP = new Image()
    webP.onload = () => resolve(true)
    webP.onerror = () => resolve(false)
    webP.src = 'data:image/webp;base64,UklGRkoAAABXRUJQVlA4WAoAAAAQAAAAAAAAAAAAQUxQSAwAAAABBxAR/Q9ERP8DAABWUDggGAAAADABAJ0BKgEAAQADADQlpAADcAD++/1QAA=='
  })
}

let webPSupported: boolean | null = null

// 定义组件的 props
const props = defineProps<{
  src: string
  alt?: string
  className?: string
  containerStyle?: CSSProperties
  lqip?: string // 低质量占位图 base64
  rootMargin?: string
  useFallback?: boolean // 是否启用 WebP 降级检测
}>()

// 组件内部状态
const containerRef = ref<HTMLElement | null>(null)
const currentSrc = ref('')
const isLoaded = ref(false)
const hasError = ref(false)
let observer: IntersectionObserver | null = null
let retryCount = 0
const MAX_RETRIES = 3

// 默认 LQIP 模糊占位符
const defaultLQIP =
  'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 8 8\'%3E%3Cfilter id=\'b\'%3E%3CfeGaussianBlur stdDeviation=\'1\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' fill=\'%23f0f0f0\'/%3E%3C/svg%3E'

const lqip = computed(() => props.lqip || defaultLQIP)

// 图片加载成功处理
const onLoad = () => {
  // 添加延迟使动画更流畅
  setTimeout(() => {
    requestAnimationFrame(() => {
      isLoaded.value = true
      hasError.value = false
    })
  }, 100)
}

// WebP 降级处理
const getFallbackSrc = (src: string): string => {
  if (!props.useFallback || webPSupported) return src
  // 如果不支持 WebP，尝试替换为 jpg/png
  return src.replace(/\.webp$/i, '.jpg').replace(/\.webp(\?.*)?$/i, '.jpg$1')
}

// 图片加载失败处理
const onError = async () => {
  hasError.value = true

  // 首次失败时尝试 WebP 降级
  if (retryCount === 0 && props.useFallback && webPSupported === null) {
    webPSupported = await checkWebPSupport()
    if (!webPSupported) {
      const fallbackSrc = getFallbackSrc(props.src)
      if (fallbackSrc !== props.src) {
        currentSrc.value = fallbackSrc
        hasError.value = false
        return
      }
    }
  }

  if (retryCount < MAX_RETRIES) {
    retryCount++
    setTimeout(() => {
      hasError.value = false
      currentSrc.value = props.src + '?retry=' + retryCount
    }, 800 * retryCount)
  }
}

// 设置 Intersection Observer 以实现懒加载
const setupIntersectionObserver = () => {
  if (!containerRef.value) return

  observer = new IntersectionObserver(
    async (entries) => {
      if (entries[0].isIntersecting) {
        // 进入视口后检查 WebP 支持
        if (props.useFallback && webPSupported === null) {
          webPSupported = await checkWebPSupport()
        }

        const img = new Image()
        // 预先解码，避免加载时闪烁
        const loadImage = (src: string): Promise<void> => {
          return new Promise((resolve, reject) => {
            img.onload = () => {
              currentSrc.value = src
              resolve()
            }
            img.onerror = reject
            img.src = src
          })
        }

        try {
          await loadImage(getFallbackSrc(props.src))
        } catch {
          onError()
        }

        observer?.disconnect()
        observer = null
      }
    },
    {
      rootMargin: props.rootMargin || '200px', // 加大提前加载距离
      threshold: 0,
    },
  )

  observer.observe(containerRef.value)
}

// 组件挂载和卸载时的处理
onMounted(() => {
  // SSR 兼容处理
  if (typeof IntersectionObserver === 'undefined') {
    currentSrc.value = props.src
  } else {
    setupIntersectionObserver()
  }
})

// 组件卸载时清理 Intersection Observer
onUnmounted(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style scoped>
.lazy-image-container {
  position: relative;
  overflow: hidden;
  transform: translateZ(0);
  will-change: opacity, transform;
  backface-visibility: hidden;
}

/* LQIP 低质量占位图 */
.lqip-placeholder {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  filter: blur(8px) saturate(1.2);
  transform: scale(1.1);
  transition: opacity 0.6s ease-out;
  z-index: 1;
  opacity: 0.8;
}

img {
  opacity: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: relative;
  z-index: 2;
}

/* 优雅的淡入效果 - 使用多帧过渡 */
img.fade-in {
  animation: imageFadeIn 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

@keyframes imageFadeIn {
  0% {
    opacity: 0;
    transform: scale(1.02);
    filter: blur(2px);
  }
  50% {
    filter: blur(0);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* 兼容旧的 loaded 类名 */
img.loaded {
  opacity: 1;
  transition: opacity 0.4s ease-out;
}

.loading-placeholder,
.error-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: transparent;
  gap: 0.5rem;
  z-index: 3;
}

.loading-spinner i,
.error-placeholder i {
  font-size: 2rem;
  color: var(--accent-color);
  opacity: 0.6;
}

.error-placeholder {
  color: var(--accent-color);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(2px);
}

.error-placeholder i {
  margin-bottom: 0.3rem;
}

.error-placeholder span {
  font-size: 0.9rem;
  opacity: 0.8;
}

/* 深色主题适配 */
:deep(.dark-theme) .error-placeholder {
  background: rgba(0, 0, 0, 0.1);
}

/* 图片悬停缩放效果 */
@media (hover: hover) {
  .lazy-image-container:hover img {
    transform: scale(1.03);
    transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }
}
</style>
