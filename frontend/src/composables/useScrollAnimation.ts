// frontend/src/composables/useScrollAnimation.ts
import { ref, onMounted, onUnmounted } from 'vue'
import type { Ref } from 'vue'

// --- 配置类型 ---

export interface ScrollAnimationOptions {
  /** 触发阈值 (0-1) */
  threshold?: number
  /** 根元素的 margin */
  rootMargin?: string
  /** 是否只触发一次 */
  once?: boolean
  /** 进入视口时的回调 */
  onEnter?: (el: Element) => void
  /** 离开视口时的回调 */
  onLeave?: (el: Element) => void
}

// --- Composable ---

/**
 * 滚动触发动画 Composable
 * 
 * 功能：
 * - 监听元素是否进入视口
 * - 自动添加/移除可见性类名
 * - 支持一次性或持续触发
 * 
 * @param target 目标元素 ref 或选择器
 * @param options 配置选项
 */
export function useScrollAnimation(
  target: Ref<Element | null> | string,
  options: ScrollAnimationOptions = {}
) {
  const {
    threshold = 0.1,
    rootMargin = '0px 0px -50px 0px',
    once = true,
    onEnter,
    onLeave,
  } = options

  const isVisible = ref(false)
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    // 获取目标元素
    const element = typeof target === 'string'
      ? document.querySelector(target)
      : target.value

    if (!element) {
      console.warn('Scroll animation target not found:', target)
      return
    }

    // 创建 Intersection Observer
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isVisible.value = true
            entry.target.classList.add('is-visible')
            onEnter?.(entry.target)

            // 如果只触发一次，取消观察
            if (once) {
              observer?.unobserve(entry.target)
            }
          } else if (!once) {
            isVisible.value = false
            entry.target.classList.remove('is-visible')
            onLeave?.(entry.target)
          }
        })
      },
      {
        threshold,
        rootMargin,
      }
    )

    // 开始观察
    observer.observe(element)
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })

  return {
    isVisible,
  }
}

/**
 * 批量滚动动画 Composable
 * 
 * 为一组元素添加滚动触发动画
 * 
 * @param selector CSS 选择器
 * @param options 配置选项
 */
export function useBatchScrollAnimation(
  selector: string,
  options: ScrollAnimationOptions & {
    /** 动画类名 */
    animationClass?: string
    /** 是否添加延迟 */
    staggerDelay?: number
  } = {}
) {
  const {
    animationClass = 'scroll-animate',
    staggerDelay = 0.1,
    threshold = 0.1,
    rootMargin = '0px 0px -50px 0px',
    once = true,
    onEnter,
    onLeave,
  } = options

  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const elements = document.querySelectorAll(selector)
    
    if (elements.length === 0) {
      console.warn('No elements found for batch scroll animation:', selector)
      return
    }

    // 为每个元素添加基础动画类
    elements.forEach((el, index) => {
      el.classList.add(animationClass)
      // 添加延迟
      if (staggerDelay > 0) {
        ;(el as HTMLElement).style.transitionDelay = `${index * staggerDelay}s`
      }
    })

    // 创建 Intersection Observer
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            onEnter?.(entry.target)

            if (once) {
              observer?.unobserve(entry.target)
            }
          } else if (!once) {
            entry.target.classList.remove('is-visible')
            onLeave?.(entry.target)
          }
        })
      },
      {
        threshold,
        rootMargin,
      }
    )

    // 观察所有元素
    elements.forEach((el) => observer?.observe(el))
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })
}

/**
 * 视差滚动效果 Composable
 * 
 * @param speed 视差速度 (0-1)
 */
export function useParallax(speed: number = 0.5) {
  const offset = ref(0)

  const handleScroll = () => {
    offset.value = window.scrollY * speed
  }

  onMounted(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
  })

  return {
    offset,
    style: computed(() => ({
      transform: `translateY(${offset.value}px)`,
    })),
  }
}

// 辅助函数
import { computed } from 'vue'
