// frontend/src/composables/useStaggerAnimation.ts
import { ref, computed, onMounted, nextTick } from 'vue'

export interface StaggerOptions {
  delay?: number // 每个元素之间的延迟 (ms)
  startDelay?: number // 整体开始前的延迟 (ms)
  duration?: number // 动画持续时间 (ms)
  easing?: string // 缓动函数
  animation?: 'fadeIn' | 'slideUp' | 'slideLeft' | 'slideRight' | 'scale' | 'flip'
}

const defaultOptions: Required<StaggerOptions> = {
  delay: 80,
  startDelay: 100,
  duration: 600,
  easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  animation: 'fadeIn',
}

export function useStaggerAnimation(options: StaggerOptions = {}) {
  const mergedOptions = { ...defaultOptions, ...options }
  const itemRefs = ref<HTMLElement[]>([])
  const isAnimating = ref(false)
  const hasAnimated = ref(false)

  const animationStyles: Record<string, (index: number) => string> = {
    fadeIn: (index) => `
      opacity: 0;
      animation: staggerFadeIn ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
    slideUp: (index) => `
      opacity: 0;
      transform: translateY(30px);
      animation: staggerSlideUp ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
    slideLeft: (index) => `
      opacity: 0;
      transform: translateX(30px);
      animation: staggerSlideLeft ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
    slideRight: (index) => `
      opacity: 0;
      transform: translateX(-30px);
      animation: staggerSlideRight ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
    scale: (index) => `
      opacity: 0;
      transform: scale(0.8);
      animation: staggerScale ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
    flip: (index) => `
      opacity: 0;
      transform: perspective(400px) rotateY(90deg);
      animation: staggerFlip ${mergedOptions.duration}ms ${mergedOptions.easing} forwards;
      animation-delay: ${mergedOptions.startDelay + index * mergedOptions.delay}ms;
    `,
  }

  const getItemStyle = (index: number) => {
    if (!hasAnimated.value) return animationStyles[mergedOptions.animation](index)
    return ''
  }

  const setItemRef = (el: unknown) => {
    const element = el as HTMLElement | null
    if (element && !itemRefs.value.includes(element)) {
      itemRefs.value.push(element)
    }
  }

  const triggerAnimation = async () => {
    if (hasAnimated.value) return
    isAnimating.value = true

    await nextTick()

    const totalDuration =
      mergedOptions.startDelay + itemRefs.value.length * mergedOptions.delay + mergedOptions.duration

    setTimeout(() => {
      isAnimating.value = false
      hasAnimated.value = true
    }, totalDuration)
  }

  const resetAnimation = () => {
    hasAnimated.value = false
    isAnimating.value = false
  }

  onMounted(() => {
    triggerAnimation()
  })

  return {
    itemRefs,
    isAnimating,
    hasAnimated,
    setItemRef,
    getItemStyle,
    triggerAnimation,
    resetAnimation,
  }
}
