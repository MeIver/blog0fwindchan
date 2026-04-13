<template>
  <div class="lazy-image-container" ref="containerRef" :style="containerStyle">
    <img
      v-if="shouldLoad"
      :src="currentSrc"
      :alt="alt"
      :class="[className, { loaded: isLoaded, 'fade-in': enableFade }]"
      @load="onLoad"
      @error="onError"
    />

    <div v-if="showSkeleton" class="skeleton-wrapper">
      <div class="skeleton-shimmer"></div>
    </div>

    <div v-if="!isLoaded && !hasError && !showSkeleton" class="loading-placeholder">
      <div class="loading-spinner">
        <i class="fas fa-circle-notch fa-spin"></i>
      </div>
    </div>

    <div v-if="hasError" class="error-placeholder">
      <i class="fas fa-image"></i>
      <span>加载中喵</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { CSSProperties } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    className?: string
    containerStyle?: CSSProperties
    showSkeleton?: boolean
    skeletonColor?: string
    enableFade?: boolean
    rootMargin?: string
    threshold?: number
  }>(),
  {
    showSkeleton: true,
    skeletonColor: 'rgba(200, 200, 200, 0.3)',
    enableFade: true,
    rootMargin: '100px',
    threshold: 0,
  }
)

const containerRef = ref<HTMLElement | null>(null)
const currentSrc = ref('')
const isLoaded = ref(false)
const hasError = ref(false)
const shouldLoad = ref(false)
let observer: IntersectionObserver | null = null
let retryCount = 0
const MAX_RETRIES = 3

const onLoad = () => {
  requestAnimationFrame(() => {
    isLoaded.value = true
    hasError.value = false
  })
}

const onError = () => {
  hasError.value = true
  if (retryCount < MAX_RETRIES) {
    retryCount++
    setTimeout(() => {
      currentSrc.value = props.src + '?retry=' + retryCount
    }, 1000 * retryCount)
  }
}

const setupIntersectionObserver = () => {
  if (!containerRef.value) return

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        shouldLoad.value = true
        const img = new Image()
        img.onload = () => {
          currentSrc.value = props.src
        }
        img.onerror = onError
        img.src = props.src
        observer?.disconnect()
        observer = null
      }
    },
    {
      rootMargin: props.rootMargin,
      threshold: props.threshold,
    }
  )

  observer.observe(containerRef.value)
}

onMounted(() => {
  setupIntersectionObserver()
})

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
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 0.3s ease;
}

img.loaded {
  opacity: 1;
}

img.fade-in {
  animation: fadeIn 0.4s ease forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    filter: blur(5px);
  }
  to {
    opacity: 1;
    filter: blur(0);
  }
}

.skeleton-wrapper {
  position: absolute;
  inset: 0;
  background: v-bind(skeletonColor);
  overflow: hidden;
}

.skeleton-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.4) 50%,
    transparent 100%
  );
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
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

.dark-theme .error-placeholder {
  background: rgba(0, 0, 0, 0.1);
}

.dark-theme .skeleton-wrapper {
  background: rgba(50, 50, 50, 0.3);
}

.dark-theme .skeleton-shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.15) 50%,
    transparent 100%
  );
}
</style>
