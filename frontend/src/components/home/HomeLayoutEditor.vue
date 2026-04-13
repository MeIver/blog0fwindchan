<!-- frontend/src/components/home/HomeLayoutEditor.vue -->
<template>
  <Transition name="slide-down">
    <div v-if="layoutStore.isEditMode" class="layout-editor glass-container">
      <div class="editor-header">
        <h3><i class="fas fa-th-large"></i> 自定义首页布局</h3>
        <button class="close-btn" @click="layoutStore.setEditMode(false)">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="editor-content">
        <!-- 布局设置 -->
        <div class="setting-section">
          <h4>布局设置</h4>
          <div class="setting-row">
            <span>列数</span>
            <div class="column-selector">
              <button
                :class="{ active: layoutStore.columnCount === 1 }"
                @click="layoutStore.setColumnCount(1)"
              >
                <i class="fas fa-columns"></i> 单列
              </button>
              <button
                :class="{ active: layoutStore.columnCount === 2 }"
                @click="layoutStore.setColumnCount(2)"
              >
                <i class="fas fa-columns"></i> 双列
              </button>
            </div>
          </div>
          <div class="setting-row">
            <span>间距</span>
            <div class="gap-slider">
              <input
                type="range"
                v-model.number="layoutStore.gapSize"
                min="10"
                max="50"
                step="5"
                @change="layoutStore.saveToLocalStorage"
              />
              <span>{{ layoutStore.gapSize }}px</span>
            </div>
          </div>
        </div>

        <!-- 组件列表 -->
        <div class="setting-section">
          <h4>组件管理</h4>
          <p class="hint">拖拽调整顺序，点击开关启用/禁用</p>
          
          <draggable
            v-model="enabledWidgetsList"
            item-key="id"
            handle=".drag-handle"
            @end="onDragEnd"
            class="widget-list"
          >
            <template #item="{ element, index }">
              <div class="widget-item" :class="{ disabled: !element.enabled }">
                <div class="drag-handle">
                  <i class="fas fa-grip-vertical"></i>
                </div>
                <span class="widget-name">{{ element.title }}</span>
                <div class="widget-actions">
                  <button
                    class="visibility-btn"
                    :class="{ hidden: !element.enabled }"
                    @click="toggleWidget(element.id)"
                  >
                    <i :class="element.enabled ? 'fas fa-eye' : 'fas fa-eye-slash'"></i>
                  </button>
                </div>
              </div>
            </template>
          </draggable>
        </div>

        <!-- 操作按钮 -->
        <div class="editor-actions">
          <button class="btn-reset" @click="confirmReset">
            <i class="fas fa-undo"></i> 重置默认
          </button>
          <button class="btn-done" @click="layoutStore.setEditMode(false)">
            <i class="fas fa-check"></i> 完成
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import draggable from 'vuedraggable'
import { useHomeLayoutStore, type HomeWidget } from '@/views/stores/homeLayoutStore'
import { useToast } from '@/composables/useToast'

const layoutStore = useHomeLayoutStore()
const { confirm, notify } = useToast()

// 使用计算属性包装 widgets 以支持拖拽
const enabledWidgetsList = computed({
  get: () => layoutStore.enabledWidgets,
  set: (value: HomeWidget[]) => {
    // 更新 order
    value.forEach((widget, index) => {
      const original = layoutStore.widgets.find(w => w.id === widget.id)
      if (original) {
        original.order = index
      }
    })
    layoutStore.saveToLocalStorage()
  },
})

const toggleWidget = (widgetId: string) => {
  layoutStore.toggleWidget(widgetId)
}

const onDragEnd = () => {
  layoutStore.saveToLocalStorage()
  notify({
    message: '布局顺序已更新',
    type: 'success',
  })
}

const confirmReset = async () => {
  const isConfirmed = await confirm(
    '确定要重置为默认布局吗？这将恢复所有组件的默认设置。',
    '重置确认'
  )
  
  if (isConfirmed) {
    layoutStore.resetLayout()
    notify({
      message: '已恢复默认布局',
      type: 'success',
    })
  }
}
</script>

<style scoped>
.layout-editor {
  position: fixed;
  top: 80px;
  right: 20px;
  width: 320px;
  max-height: calc(100vh - 100px);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.editor-header h3 {
  margin: 0;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(0, 0, 0, 0.1);
}

.editor-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.setting-section {
  margin-bottom: 24px;
}

.setting-section h4 {
  margin: 0 0 12px 0;
  font-size: 0.95rem;
  color: var(--text-color);
  opacity: 0.8;
}

.hint {
  margin: 0 0 12px 0;
  font-size: 0.8rem;
  color: #666;
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.column-selector {
  display: flex;
  gap: 8px;
}

.column-selector button {
  padding: 6px 12px;
  border: 1px solid rgba(0, 0, 0, 0.2);
  background: rgba(0, 0, 0, 0.05);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.85rem;
}

.column-selector button.active {
  background: #0077ff;
  color: white;
  border-color: #0077ff;
}

.gap-slider {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gap-slider input[type="range"] {
  width: 100px;
}

.gap-slider span {
  min-width: 40px;
  text-align: right;
  font-size: 0.85rem;
}

.widget-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.widget-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 8px;
  transition: all 0.2s ease;
}

.widget-item:hover {
  background: rgba(0, 0, 0, 0.06);
}

.widget-item.disabled {
  opacity: 0.5;
}

.drag-handle {
  cursor: grab;
  padding: 4px 8px;
  margin-right: 8px;
  color: #999;
}

.drag-handle:active {
  cursor: grabbing;
}

.widget-name {
  flex: 1;
  font-size: 0.9rem;
}

.widget-actions {
  display: flex;
  gap: 8px;
}

.visibility-btn {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
  color: #0077ff;
}

.visibility-btn:hover {
  background: rgba(0, 119, 255, 0.1);
}

.visibility-btn.hidden {
  color: #999;
}

.editor-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.editor-actions button {
  flex: 1;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-reset {
  background: rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0, 0, 0, 0.2);
  color: var(--text-color);
}

.btn-reset:hover {
  background: rgba(0, 0, 0, 0.1);
}

.btn-done {
  background: #0077ff;
  border: 1px solid #0077ff;
  color: white;
}

.btn-done:hover {
  background: #0056cc;
}

/* 滑入动画 */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 深色主题适配 */
:global(.dark-theme) .layout-editor {
  color: rgba(255, 255, 255, 0.9);
}

:global(.dark-theme) .close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

:global(.dark-theme) .widget-item {
  background: rgba(255, 255, 255, 0.05);
}

:global(.dark-theme) .widget-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

:global(.dark-theme) .column-selector button {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

:global(.dark-theme) .btn-reset {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

:global(.dark-theme) .hint {
  color: #999;
}
</style>
