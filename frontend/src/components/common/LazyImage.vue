<!-- frontend\src\components\common\LazyImage.vue -->
<template>
  <div 
    class="lazy-image-container" 
    ref="containerRef" 
    :style="containerStyle"
    :class="{ 
      'is-loading': !isLoaded && !hasError, 
      'is-loaded': isLoaded,
      'is-error': hasError,
      'use-skeleton': useSkeleton,
      'use-blur': useBlurPlaceholder 
    }"
  >
    <!-- 骨架屏占位 -->
    <div v-if="useSkeleton && !isLoaded && !hasError" class="skeleton-placeholder">
      <div class="skeleton-shimmer"></div>
    </div>

    <!-- 模糊占位图 -->
    <div 
      v-if="useBlurPlaceholder && blurPlaceholder && !isLoaded && !hasError" 
      class="blur-placeholder"
      :style="{ backgroundImage: `url(${blurPlaceholder})` }"
    ></div>

    <!-- 主图片 -->
    <img
      :src="currentSrc"
      :alt="alt"
      :class="[className, { loaded: isLoaded }]"
      @load="onLoad"
      @error="onError"
      decoding="async"
    />

    <!-- 加载中状态 -->
    <div v-if="!isLoaded && !hasError && !useSkeleton" class="loading-placeholder">
      <div class="loading-spinner">
        <i class="fas fa-circle-notch fa-spin"></i>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-if="hasError" class="error-placeholder">
      <i class="fas fa-image"></i>
      <span>{{ errorText }}</span>
      <button v-if="retryable" class="retry-btn" @click="retryLoad">
        <i class="fas fa-redo"></i> 重试
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import type { CSSProperties } from 'vue'

// 定义组件的 props
const props = defineProps<{
  src: string
  alt?: string
  className?: string
  containerStyle?: CSSProperties
  /** 是否使用骨架屏占位 */
  useSkeleton?: boolean
  /** 是否使用模糊占位图 */
  useBlurPlaceholder?: boolean
  /** 模糊占位图 URL（低分辨率版本） */
  blurPlaceholder?: string
  /** 错误提示文本 */
  errorText?: string
  /** 是否允许重试 */
  retryable?: boolean
  /** 预加载偏移量（像素） */
  rootMargin?: string
  /** 图片加载阈值 */
  threshold?: number
}>()

// 默认值
const errorText = computed(() => props.errorText ?? '加载失败')
const retryable = computed(() => props.retryable ?? true)
const rootMargin = computed(() => props.rootMargin ?? '100px')
const threshold = computed(() => props.threshold ?? 0)

// 组件内部状态
const containerRef = ref<HTMLElement | null>(null)
const currentSrc = ref('')
const isLoaded = ref(false)
const hasError = ref(false)
let observer: IntersectionObserver | null = null
let retryCount = 0
const MAX_RETRIES = 3

// 图片加载成功处理
const onLoad = () => {
  requestAnimationFrame(() => {
    isLoaded.value = true
    hasError.value = false
  })
}

// 图片加载失败处理
const onError = () => {
  hasError.value = true
  isLoaded.value = false
  
  if (retryCount < MAX_RETRIES && retryable.value) {
    retryCount++
    setTimeout(() => {
      currentSrc.value = props.src + '?retry=' + retryCount
      hasError.value = false
    }, 1000 * retryCount)
  }
}

// 手动重试加载
const retryLoad = () => {
  hasError.value = false
  retryCount = 0
  
  const img = new Image()
  img.onload = () => {
    currentSrc.value = props.src
  }
  img.onerror = onError
  img.src = props.src
}

// 设置 Intersection Observer 以实现懒加载
const setupIntersectionObserver = () => {
  if (!containerRef.value) return

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        loadImage()
        observer?.disconnect()
        observer = null
      }
    },
    {
      rootMargin: rootMargin.value,
      threshold: threshold.value,
    },
  )

  observer.observe(containerRef.value)
}

// 加载图片
const loadImage = () => {
  const img = new Image()
  img.onload = () => {
    currentSrc.value = props.src
  }
  img.onerror = onError
  img.src = props.src
}

// 组件挂载和卸载时的处理
onMounted(() => {
  // 如果有模糊占位图，先加载它
  if (props.blurPlaceholder && props.useBlurPlaceholder) {
    const blurImg = new Image()
    blurImg.src = props.blurPlaceholder
  }
  
  setupIntersectionObserver()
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
  will-change: opacity;
  backface-visibility: hidden;
}

img {
  opacity: 0;
  transition: opacity 0.3s ease;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

img.loaded {
  opacity: 1;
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
}

.loading-spinner i,
.error-placeholder i {
  font-size: 2rem;
  color: var(--accent-color);
  opacity: 0.6; /* 降低不透明度 */
}

.error-placeholder {
  color: var(--accent-color); /* 使用主题色替换红色 */
  background: rgba(255, 255, 255, 0.1); /* 添加柔和背景 */
  backdrop-filter: blur(2px);
}

.error-placeholder i {
  margin-bottom: 0.3rem;
}

.error-placeholder span {
  font-size: 0.9rem;
  opacity: 0.8;
}

.retry-btn {
  margin-top: 8px;
  padding: 6px 12px;
  background: rgba(0, 119, 255, 0.2);
  border: 1px solid rgba(0, 119, 255, 0.3);
  border-radius: 6px;
  color: inherit;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.retry-btn:hover {
  background: rgba(0, 119, 255, 0.3);
}

/* 骨架屏样式 */
.skeleton-placeholder {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.06) 25%,
    rgba(0, 0, 0, 0.1) 50%,
    rgba(0, 0, 0, 0.06) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: inherit;
  overflow: hidden;
}

.skeleton-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  animation: shimmer 2s infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* 模糊占位图样式 */
.blur-placeholder {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  filter: blur(20px) brightness(0.9);
  transform: scale(1.1);
  transition: opacity 0.3s ease;
}

.is-loaded .blur-placeholder {
  opacity: 0;
}

/* 状态类样式 */
.lazy-image-container.is-loading {
  background: rgba(0, 0, 0, 0.03);
}

.lazy-image-container.is-loaded {
  background: transparent;
}

.lazy-image-container.is-error {
  background: rgba(255, 0, 0, 0.03);
}

/* 深色主题适配 */
.dark-theme .error-placeholder {
  background: rgba(0, 0, 0, 0.2);
}

.dark-theme .skeleton-placeholder {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.06) 25%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.06) 75%
  );
  background-size: 200% 100%;
}

.dark-theme .skeleton-shimmer {
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
}

.dark-theme .lazy-image-container.is-loading {
  background: rgba(255, 255, 255, 0.05);
}

.dark-theme .lazy-image-container.is-error {
  background: rgba(255, 100, 100, 0.1);
}
</style>
