<!-- src/components/admin/SettingsModal.vue -->
<template>
  <BaseModal
    :show="modalStore.showSettings"
    width="700px"
    height="600px"
    @close="modalStore.closeSettings"
  >
    <div class="settings-layout">
      <!-- 顶部固定区域：标题 + 导航 -->
      <div class="settings-header">
        <h2>Website&nbsp;Settings</h2>
        <nav class="settings-nav">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="modal-nav-pill"
            :class="{ active: activeTab === tab.id }"
            @click="scrollToSection(tab.id)"
          >
            <i :class="tab.icon"></i> {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- 中间滚动区域 -->
      <div class="settings-scroll-area" ref="scrollContainer">
        <!-- 分组 A: 主题设置 -->
        <section id="section-theme" class="settings-group">
          <div class="group-title">主题设置 (Theme)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>主题模式</span>
              <small>选择亮色、暗色或跟随系统主题</small>
            </div>
            <div class="theme-mode-selector">
              <button
                v-for="option in themeModeOptions"
                :key="option.value"
                class="theme-mode-btn"
                :class="{ active: themeSettings.mode === option.value }"
                @click="handleThemeModeChange(option.value)"
              >
                <i :class="option.icon"></i>
                <span>{{ option.label }}</span>
              </button>
            </div>
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>主题切换动画时长 (ms)</span>
              <small>调整主题切换时的过渡动画速度</small>
            </div>
            <div class="slider-container">
              <input
                type="range"
                v-model.number="themeSettings.transitionDuration"
                min="0"
                max="1000"
                step="100"
              />
              <span class="slider-value">{{ themeSettings.transitionDuration }}</span>
            </div>
          </div>

          <div class="theme-preview">
            <div class="preview-card light-preview" :class="{ 'current-theme': themeSettings.mode === 'light' }">
              <div class="preview-header"></div>
              <div class="preview-content">
                <div class="preview-line"></div>
                <div class="preview-line short"></div>
              </div>
            </div>
            <div class="preview-card dark-preview" :class="{ 'current-theme': themeSettings.mode === 'dark' }">
              <div class="preview-header"></div>
              <div class="preview-content">
                <div class="preview-line"></div>
                <div class="preview-line short"></div>
              </div>
            </div>
          </div>
        </section>

        <div class="divider"></div>

        <!-- 分组 B: 过渡动画设置 -->
        <section id="section-transition" class="settings-group">
          <div class="group-title">过渡动画 (Transitions)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>动画效果</span>
              <small>选择页面切换时的过渡效果</small>
            </div>
            <div class="transition-selector">
              <button
                v-for="effect in transitionEffects"
                :key="effect.value"
                class="transition-btn"
                :class="{ active: transitionSettings.effect === effect.value }"
                @click="transitionSettings.effect = effect.value"
              >
                <i :class="effect.icon"></i>
                <span>{{ effect.label }}</span>
              </button>
            </div>
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>动画时长 (ms)</span>
              <small>调整过渡动画的持续时间</small>
            </div>
            <div class="slider-container">
              <input
                type="range"
                v-model.number="transitionSettings.duration"
                min="100"
                max="1000"
                step="50"
              />
              <span class="slider-value">{{ transitionSettings.duration }}</span>
            </div>
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>启用模糊效果</span>
              <small>在过渡动画中添加模糊特效</small>
            </div>
            <button
              class="toggle-switch"
              :class="{ active: transitionSettings.enableBlur }"
              @click="transitionSettings.enableBlur = !transitionSettings.enableBlur"
            >
              <div class="toggle-knob"></div>
            </button>
          </div>

          <div class="transition-preview">
            <div class="preview-box" :class="['effect-' + transitionSettings.effect]">
              <div class="preview-content">预览效果</div>
            </div>
          </div>
        </section>

        <div class="divider"></div>

        <!-- 分组 C: 视觉特效（包含粒子与打字机） -->
        <section id="section-visual-effects" class="settings-group">
          <div class="group-title">视觉特效 (Visual Effects)</div>

          <!-- 子分组：背景粒子 -->
          <div class="sub-group-label">背景粒子 (Particles)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>启用粒子</span>
              <small>只有PC端能享受传说中的的动态背景哦ヾ(•ω•`)o</small>
            </div>
            <button
              class="toggle-switch"
              :class="{ active: particleSettings.enabled }"
              @click="particleSettings.enabled = !particleSettings.enabled"
            >
              <div class="toggle-knob"></div>
            </button>
          </div>

          <template v-if="particleSettings.enabled">
            <div class="setting-row">
              <div class="row-label">
                <span>粒子数量</span>
                <small>小心一点哦，过多可能导致卡顿！awa</small>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="particleSettings.count"
                  min="10"
                  max="300"
                  step="10"
                />
                <span class="slider-value">{{ particleSettings.count }}</span>
              </div>
            </div>

            <div class="setting-row">
              <div class="row-label">
                <span>运动速度</span>
                <small>调节粒子的漂浮快↑慢↓ ( ⓛ ω ⓛ *)</small>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="particleSettings.baseSpeed"
                  min="0.1"
                  max="2.0"
                  step="0.1"
                />
                <span class="slider-value">{{ particleSettings.baseSpeed }}</span>
              </div>
            </div>
          </template>

          <div class="divider-dashed"></div>

          <!-- 子分组：打字机 -->
          <div class="sub-group-label">文章打字机 (TypeWriter)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>启用打字动画</span>
              <small>关闭后首页将直接显示完整文本，不再磨叽咧！</small>
            </div>
            <button
              class="toggle-switch"
              :class="{ active: settings.enabled }"
              @click="settings.enabled = !settings.enabled"
            >
              <div class="toggle-knob"></div>
            </button>
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>启动延迟 (ms)</span>
              <small>进入页面后，要等待这么久才会开始打字哦</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="settings.initialDelay"
              step="100"
            />
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>打字间隔 (ms)</span>
              <small>数值越小，打字速度当然就越快的啦</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="settings.speed"
              step="5"
              min="1"
            />
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>块大小 (Chunk Size)</span>
              <small>每次打出的字符数，长文建议调大一点点♪(´▽｀)</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="settings.chunkSize"
              min="1"
              max="10"
            />
          </div>
        </section>

        <div class="divider"></div>

        <!-- 分组 B: 消息通知 -->
        <section id="section-toast" class="settings-group">
          <div class="group-title">消息通知 (Notifications)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>弹窗位置</span>
              <small>选择吐司弹窗会在哪里出现！</small>
            </div>
            <select class="modal-select" v-model="toastSettings.position">
              <option value="bottom-left">左下角 (Bottom Left)</option>
              <option value="top-left">左上角 (Top Left)</option>
              <option value="bottom-right">右下角 (Bottom Right)</option>
              <option value="top-right">右上角 (Top Right)</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>默认停留时间 (ms)</span>
              <small>吐司弹窗自己溜走前的等待时间ovO</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="toastSettings.duration"
              step="500"
              min="1000"
            />
          </div>
        </section>

        <div class="divider"></div>

        <!-- 分组 C: 显示 -->
        <section id="section-display" class="settings-group">
          <div class="group-title">分页容量 (Pagination)</div>
          <div class="sub-group-label">前台分页容量 (Frontend Pagination)</div>

          <div class="setting-row">
            <div class="row-label">
              <span>文章列表</span>
              <small>文章列表中每页显示的文章卡片数哦</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="paginationSettings.articles"
              min="1"
              max="20"
            />
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>友链列表</span>
              <small>友链页面每页显示的卡片数！</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="paginationSettings.friends"
              min="1"
              max="50"
            />
          </div>

          <div class="setting-row">
            <div class="row-label">
              <span>画廊列表</span>
              <small>画廊页面每页显示的图片数OwO</small>
            </div>
            <input
              type="number"
              class="modal-input short-input"
              v-model.number="paginationSettings.gallery"
              min="1"
              max="50"
            />
          </div>

          <!-- 后台设置 -->
          <template v-if="isAdmin">
            <div class="divider-dashed"></div>

            <div class="sub-group-label">后台管理分页 (Admin Pagination)</div>

            <div class="setting-grid">
              <div class="setting-grid-item">
                <label>文章管理</label>
                <input
                  type="number"
                  class="modal-input tiny-input"
                  v-model.number="paginationSettings.adminArticles"
                  min="5"
                  max="100"
                />
              </div>
              <div class="setting-grid-item">
                <label>友链管理</label>
                <input
                  type="number"
                  class="modal-input tiny-input"
                  v-model.number="paginationSettings.adminFriends"
                  min="5"
                  max="100"
                />
              </div>
              <div class="setting-grid-item">
                <label>画廊管理</label>
                <input
                  type="number"
                  class="modal-input tiny-input"
                  v-model.number="paginationSettings.adminGallery"
                  min="5"
                  max="100"
                />
              </div>
              <div class="setting-grid-item">
                <label>计划管理</label>
                <input
                  type="number"
                  class="modal-input tiny-input"
                  v-model.number="paginationSettings.adminPlans"
                  min="5"
                  max="100"
                />
              </div>
            </div>
          </template>
        </section>
      </div>

      <!-- 底部固定区域 -->
      <div class="settings-footer">
        <button class="modal-btn-text" @click="reset">恢复默认</button>
        <button class="modal-btn-primary" @click="save">保存更改</button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { useSettingsStore } from '@/views/stores/useSettingsStore'
import { useThemeStore, type ThemeMode } from '@/views/stores/themeStore'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useAdminStore } from '@/views/stores/adminStore'
import { useToast } from '@/composables/useToast'
import BaseModal from '../common/BaseModal.vue'

const modalStore = useGlobalModalStore()
const settingsStore = useSettingsStore()
const themeStore = useThemeStore()
const adminStore = useAdminStore()
const { confirm, notify } = useToast()

const isAdmin = computed(() => adminStore.isAuthenticated)

const settings = reactive({ ...settingsStore.typeWriter })
const particleSettings = reactive({ ...settingsStore.particles })
const paginationSettings = reactive({ ...settingsStore.pagination })
const toastSettings = reactive({ ...settingsStore.toast })
const transitionSettings = reactive({ ...settingsStore.transition })
const themeSettings = reactive({
  mode: themeStore.settings.mode,
  transitionDuration: themeStore.settings.transitionDuration,
})

const tabs = [
  { id: 'section-theme', name: '主题设置', icon: 'fas fa-palette' },
  { id: 'section-transition', name: '过渡动画', icon: 'fas fa-magic' },
  { id: 'section-visual-effects', name: '视觉特效', icon: 'fas fa-wand-magic-sparkles' },
  { id: 'section-toast', name: '消息通知', icon: 'fas fa-bell' },
  { id: 'section-display', name: '分页容量', icon: 'fas fa-th-list' },
]
const activeTab = ref('section-theme')
const scrollContainer = ref<HTMLElement | null>(null)

const themeModeOptions: { value: ThemeMode; label: string; icon: string }[] = [
  { value: 'light', label: '亮色模式', icon: 'fas fa-sun' },
  { value: 'dark', label: '暗色模式', icon: 'fas fa-moon' },
  { value: 'system', label: '跟随系统', icon: 'fas fa-desktop' },
]

const transitionEffects: { value: string; label: string; icon: string }[] = [
  { value: 'fade', label: '淡入淡出', icon: 'fas fa-circle-half-stroke' },
  { value: 'slide', label: '滑动', icon: 'fas fa-arrows-left-right' },
  { value: 'zoom', label: '缩放', icon: 'fas fa-magnifying-glass-plus' },
  { value: 'flip', label: '翻转', icon: 'fas fa-rotate' },
  { value: 'none', label: '无动画', icon: 'fas fa-ban' },
]

const scrollToSection = (id: string) => {
  activeTab.value = id
  const el = document.getElementById(id)
  const container = scrollContainer.value

  if (el && container) {
    const top = el.offsetTop - 20
    container.scrollTo({
      top: top,
      behavior: 'smooth',
    })
  }
}

const handleThemeModeChange = (mode: ThemeMode) => {
  themeSettings.mode = mode
  themeStore.setThemeMode(mode)
}

const save = () => {
  settingsStore.setTypeWriterSettings(settings)
  settingsStore.setParticleSettings(particleSettings)
  settingsStore.setPaginationSettings(paginationSettings)
  settingsStore.setToastSettings(toastSettings)
  settingsStore.setTransitionSettings(transitionSettings)
  themeStore.setThemeMode(themeSettings.mode)
  themeStore.setTransitionDuration(themeSettings.transitionDuration)

  notify({
    message: '设置已保存并生效了(☆▽☆)！',
    type: 'success',
  })

  setTimeout(() => modalStore.closeSettings(), 600)
}

const reset = async () => {
  const isConfirmed = await confirm(
    '此操作将重置所有的设置参数哦，不能撤销0w0~',
    '真的要重置吗(￣ω￣(￣ω￣〃)',
  )

  if (!isConfirmed) return

  settingsStore.resetTypeWriterSettings()
  settingsStore.resetParticleSettings()
  settingsStore.resetPaginationSettings()
  settingsStore.resetToastSettings()
  settingsStore.resetTransitionSettings()

  Object.assign(settings, settingsStore.typeWriter)
  Object.assign(particleSettings, settingsStore.particles)
  Object.assign(paginationSettings, settingsStore.pagination)
  Object.assign(toastSettings, settingsStore.toast)
  Object.assign(transitionSettings, settingsStore.transition)
  themeSettings.mode = 'light'
  themeSettings.transitionDuration = 500
  themeStore.setThemeMode('light')
  themeStore.setTransitionDuration(500)

  notify({
    message: '已恢复默认设置',
    type: 'success',
  })
}
</script>

<style scoped>
.settings-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.settings-header {
  padding: 1.5rem 2rem 0.5rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  flex-shrink: 0; /* 防止头部被压缩 */
}

.settings-header h2 {
  margin: 0 0 1rem 0;
  font-family: 'FleurDeLeah', cursive;
  font-size: 2.2rem;
  color: var(--accent-color);
}

.settings-nav {
  display: flex;
  gap: 0.5rem;
}

/* 滚动区域样式 */
.settings-scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 2rem;
  position: relative; /* 作为 offsetParent */
  scroll-behavior: smooth;
}

.settings-group {
  margin-bottom: 2rem;
  /* 确保有足够的空间被滚动定位 */
  scroll-margin-top: 20px;
}

.group-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: var(--light-text);
  text-transform: uppercase;
  margin-bottom: 1.2rem;
  letter-spacing: 0.5px;
  border-left: 3px solid #0077ff;
  background: #0077ff0a;
  padding-left: 8px;
}

.sub-group-label {
  font-size: 1rem;
  font-weight: bold;
  color: var(--light-text);
  opacity: 0.8;
  margin: 1rem 0 0.5rem 0;
  padding-left: 0.5rem;
  border-left: 3px solid var(--light-text);
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.2rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}
.setting-row:last-child {
  border-bottom: none;
}

.row-label {
  display: flex;
  flex-direction: column;
  max-width: 70%;
}

.row-label span {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-color);
  margin-bottom: 4px;
}

.row-label small {
  font-size: 0.8rem;
  color: #999;
  line-height: 1.4;
}

.short-input {
  width: 80px;
  text-align: center;
}

.divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.05);
  margin: 1rem 0 2rem;
}

/* 底部 */
.settings-footer {
  padding: 1rem 2rem;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  flex-shrink: 0; /* 防止底部被压缩 */
}

/* 后台设置专属样式 */
.divider-dashed {
  height: 1px;
  border-top: 1px dashed rgba(0, 0, 0, 0.1);
  margin: 1.5rem 0;
}

.setting-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  background: rgba(0, 0, 0, 0.02);
  padding: 1rem;
  border-radius: 8px;
}

.setting-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.setting-grid-item label {
  font-size: 0.85rem;
  color: #666;
  font-weight: 600;
}

.tiny-input {
  width: 60px;
  text-align: center;
  padding: 4px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 4px;
}

/* 主题模式选择器 */
.theme-mode-selector {
  display: flex;
  gap: 0.5rem;
}

.theme-mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  padding: 0.6rem 1rem;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
}

.theme-mode-btn i {
  font-size: 1.2rem;
  color: var(--accent-color);
  opacity: 0.7;
}

.theme-mode-btn span {
  font-size: 0.75rem;
  color: #666;
}

.theme-mode-btn:hover {
  background: rgba(255, 255, 255, 0.8);
  border-color: var(--accent-color);
}

.theme-mode-btn.active {
  background: var(--accent-color);
  border-color: var(--accent-color);
}

.theme-mode-btn.active i,
.theme-mode-btn.active span {
  color: white;
  opacity: 1;
}

/* 主题预览卡片 */
.theme-preview {
  display: flex;
  gap: 1.5rem;
  margin-top: 1rem;
  justify-content: center;
}

.preview-card {
  width: 120px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  cursor: pointer;
}

.preview-card.current-theme {
  border-color: var(--accent-color);
  box-shadow: 0 0 15px rgba(0, 119, 255, 0.3);
}

.light-preview {
  background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
}

.light-preview .preview-header {
  height: 20px;
  background: rgba(255, 255, 255, 0.8);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.light-preview .preview-content {
  padding: 8px;
}

.light-preview .preview-line {
  height: 8px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  margin-bottom: 6px;
}

.light-preview .preview-line.short {
  width: 60%;
}

.dark-preview {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.dark-preview .preview-header {
  height: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dark-preview .preview-content {
  padding: 8px;
}

.dark-preview .preview-line {
  height: 8px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  margin-bottom: 6px;
}

.dark-preview .preview-line.short {
  width: 60%;
}

/* 滑块样式 */
.slider-container {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.slider-container input[type='range'] {
  width: 120px;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
  outline: none;
}

.slider-container input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--accent-color);
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.slider-container input[type='range']::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.slider-value {
  min-width: 40px;
  text-align: center;
  font-weight: 600;
  color: var(--accent-color);
}

/* 深色主题适配 */
.dark-theme .theme-mode-btn {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

.dark-theme .theme-mode-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.dark-theme .slider-container input[type='range'] {
  background: rgba(255, 255, 255, 0.2);
}

/* 过渡动画选择器 */
.transition-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.transition-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  padding: 0.5rem 0.8rem;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 70px;
}

.transition-btn i {
  font-size: 1rem;
  color: var(--accent-color);
  opacity: 0.7;
}

.transition-btn span {
  font-size: 0.7rem;
  color: #666;
}

.transition-btn:hover {
  background: rgba(255, 255, 255, 0.8);
  border-color: var(--accent-color);
}

.transition-btn.active {
  background: var(--accent-color);
  border-color: var(--accent-color);
}

.transition-btn.active i,
.transition-btn.active span {
  color: white;
  opacity: 1;
}

/* 过渡动画预览 */
.transition-preview {
  margin-top: 1rem;
  display: flex;
  justify-content: center;
}

.preview-box {
  width: 200px;
  height: 100px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  position: relative;
  overflow: hidden;
}

.preview-content {
  z-index: 1;
}

.preview-box.effect-fade {
  animation: previewFade 1.5s ease infinite;
}

.preview-box.effect-slide {
  animation: previewSlide 1.5s ease infinite;
}

.preview-box.effect-zoom {
  animation: previewZoom 1.5s ease infinite;
}

.preview-box.effect-flip {
  animation: previewFlip 1.5s ease infinite;
}

.preview-box.effect-none {
  animation: none;
}

@keyframes previewFade {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@keyframes previewSlide {
  0%,
  100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(20px);
  }
}

@keyframes previewZoom {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.9);
  }
}

@keyframes previewFlip {
  0%,
  100% {
    transform: perspective(400px) rotateY(0);
  }
  50% {
    transform: perspective(400px) rotateY(15deg);
  }
}

/* 深色主题适配 */
.dark-theme .transition-btn {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

.dark-theme .transition-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
