<!--
  @file MarkdownEditor.vue
  @description Markdown 编辑器组件，支持编辑和实时预览
-->
<template>
  <div class="markdown-editor">
    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <div class="toolbar-group">
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('**', '**')"
          title="加粗"
        >
          <i class="fas fa-bold"></i>
        </button>
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('*', '*')"
          title="斜体"
        >
          <i class="fas fa-italic"></i>
        </button>
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('~~', '~~')"
          title="删除线"
        >
          <i class="fas fa-strikethrough"></i>
        </button>
      </div>
      <div class="toolbar-divider"></div>
      <div class="toolbar-group">
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('[', '](url)')"
          title="链接"
        >
          <i class="fas fa-link"></i>
        </button>
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('`', '`')"
          title="行内代码"
        >
          <i class="fas fa-code"></i>
        </button>
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('```\n', '\n```')"
          title="代码块"
        >
          <i class="fas fa-file-code"></i>
        </button>
      </div>
      <div class="toolbar-divider"></div>
      <div class="toolbar-group">
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('- ')">
          title="列表"
        >
          <i class="fas fa-list-ul"></i>
        </button>
        <button
          type="button"
          class="toolbar-btn"
          @click="insertMarkdown('> ')"
          title="引用"
        >
          <i class="fas fa-quote-right"></i>
        </button>
      </div>
      <div class="toolbar-divider"></div>
      <div class="toolbar-group">
        <EmojiPicker @select="insertEmoji" />
      </div>
      <div class="toolbar-spacer"></div>
      <div class="toolbar-group">
        <button
          type="button"
          :class="['toolbar-btn', 'preview-btn', { active: showPreview }]"
          @click="showPreview = !showPreview"
          title="预览"
        >
          <i class="fas fa-eye"></i>
          <span>{{ showPreview ? '隐藏预览' : '预览' }}</span>
        </button>
      </div>
    </div>

    <!-- 编辑区域 -->
    <div :class="['editor-container', { 'with-preview': showPreview }]">
      <textarea
        ref="textareaRef"
        :value="modelValue"
        @input="handleInput"
        @keydown="handleKeydown"
        :placeholder="placeholder"
        class="editor-textarea"
        :rows="rows"
      ></textarea>

      <!-- 预览区域 -->
      <transition name="preview-slide">
        <div v-if="showPreview" class="preview-panel">
          <div class="preview-header">
            <i class="fas fa-eye"></i>
            <span>实时预览</span>
          </div>
          <div class="preview-content markdown-body" v-html="renderedContent"></div>
        </div>
      </transition>
    </div>

    <!-- 底部信息栏 -->
    <div class="editor-footer">
      <span class="char-count" :class="{ 'near-limit': charCount > 4500 }">
        {{ charCount }} / 5000
      </span>
      <span class="markdown-hint">
        <i class="fab fa-markdown"></i>
        支持 Markdown 语法
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import MarkdownIt from 'markdown-it'
import EmojiPicker from './EmojiPicker.vue'

const props = defineProps<{
  modelValue: string
  placeholder?: string
  rows?: number
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const textareaRef = ref<HTMLTextAreaElement>()
const showPreview = ref(false)

// 初始化 markdown-it
const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: true,
})

const charCount = computed(() => props.modelValue.length)

const renderedContent = computed(() => {
  if (!props.modelValue.trim()) {
    return '<p class="empty-preview">开始输入以查看预览...</p>'
  }
  return md.render(props.modelValue)
})

const handleInput = (e: Event) => {
  const target = e.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

const handleKeydown = (e: KeyboardEvent) => {
  // Tab 键插入缩进
  if (e.key === 'Tab') {
    e.preventDefault()
    insertMarkdown('  ')
  }
}

const insertEmoji = (emoji: string) => {
  insertTextAtCursor(emoji)
}

const insertMarkdown = (before: string, after: string = '') => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const value = props.modelValue
  const selected = value.substring(start, end)

  const newValue = value.substring(0, start) + before + selected + after + value.substring(end)
  emit('update:modelValue', newValue)

  // 恢复光标位置
  setTimeout(() => {
    const newCursorPos = start + before.length + selected.length
    textarea.focus()
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  }, 0)
}

const insertTextAtCursor = (text: string) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const value = props.modelValue

  const newValue = value.substring(0, start) + text + value.substring(end)
  emit('update:modelValue', newValue)

  // 恢复光标位置
  setTimeout(() => {
    const newCursorPos = start + text.length
    textarea.focus()
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  }, 0)
}

// 暴露方法给父组件
defineExpose({
  focus: () => textareaRef.value?.focus(),
  clear: () => emit('update:modelValue', ''),
})
</script>

<style scoped>
.markdown-editor {
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.5);
  transition: all 0.2s;
}

.dark-theme .markdown-editor {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

.markdown-editor:focus-within {
  border-color: var(--accent-color, #0077ff);
  box-shadow: 0 0 0 3px rgba(0, 119, 255, 0.1);
}

/* 工具栏 */
.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.02);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  flex-wrap: wrap;
}

.dark-theme .editor-toolbar {
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(255, 255, 255, 0.05);
}

.toolbar-group {
  display: flex;
  gap: 2px;
}

.toolbar-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color-secondary, #666);
  font-size: 0.85rem;
  transition: all 0.2s;
}

.toolbar-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.dark-theme .toolbar-btn {
  color: #999;
}

.dark-theme .toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #eee;
}

.toolbar-btn.preview-btn {
  width: auto;
  padding: 0 12px;
  gap: 6px;
}

.toolbar-btn.preview-btn.active {
  background: var(--accent-color, #0077ff);
  color: white;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background: rgba(0, 0, 0, 0.1);
  margin: 0 4px;
}

.dark-theme .toolbar-divider {
  background: rgba(255, 255, 255, 0.1);
}

.toolbar-spacer {
  flex: 1;
}

/* 编辑容器 */
.editor-container {
  display: flex;
  min-height: 120px;
}

.editor-container.with-preview {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.editor-textarea {
  flex: 1;
  width: 100%;
  padding: 12px;
  border: none;
  outline: none;
  resize: vertical;
  font-family: inherit;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-color);
  background: transparent;
  min-height: 120px;
}

.editor-textarea::placeholder {
  color: var(--text-color-secondary, #999);
}

/* 预览面板 */
.preview-panel {
  border-left: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  min-height: 120px;
}

.dark-theme .preview-panel {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.02);
}

.preview-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  font-size: 0.8rem;
  color: var(--text-color-secondary, #666);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .preview-header {
  border-color: rgba(255, 255, 255, 0.05);
}

.preview-content {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  max-height: 300px;
}

.preview-content :deep(.empty-preview) {
  color: var(--text-color-secondary, #999);
  font-style: italic;
  text-align: center;
  padding: 20px;
}

/* Markdown 样式 */
.preview-content :deep(p) {
  margin: 0 0 12px;
  line-height: 1.6;
}

.preview-content :deep(p:last-child) {
  margin-bottom: 0;
}

.preview-content :deep(strong) {
  font-weight: 600;
}

.preview-content :deep(em) {
  font-style: italic;
}

.preview-content :deep(del) {
  text-decoration: line-through;
  opacity: 0.7;
}

.preview-content :deep(code) {
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'JetBrainsMono', monospace;
  font-size: 0.9em;
}

.dark-theme .preview-content :deep(code) {
  background: rgba(255, 255, 255, 0.1);
}

.preview-content :deep(pre) {
  background: rgba(0, 0, 0, 0.05);
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 8px 0;
}

.dark-theme .preview-content :deep(pre) {
  background: rgba(255, 255, 255, 0.05);
}

.preview-content :deep(pre code) {
  background: none;
  padding: 0;
}

.preview-content :deep(blockquote) {
  border-left: 3px solid var(--accent-color, #0077ff);
  padding-left: 12px;
  margin: 8px 0;
  color: var(--text-color-secondary, #666);
}

.preview-content :deep(ul),
.preview-content :deep(ol) {
  margin: 8px 0;
  padding-left: 24px;
}

.preview-content :deep(li) {
  margin: 4px 0;
}

.preview-content :deep(a) {
  color: var(--accent-color, #0077ff);
  text-decoration: none;
}

.preview-content :deep(a:hover) {
  text-decoration: underline;
}

/* 底部信息栏 */
.editor-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.02);
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  font-size: 0.8rem;
  color: var(--text-color-secondary, #999);
}

.dark-theme .editor-footer {
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(255, 255, 255, 0.05);
}

.char-count.near-limit {
  color: #ff9500;
  font-weight: 500;
}

.markdown-hint {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 动画 */
.preview-slide-enter-active,
.preview-slide-leave-active {
  transition: all 0.3s ease;
}

.preview-slide-enter-from,
.preview-slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* 响应式 */
@media (max-width: 640px) {
  .editor-container.with-preview {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
  }

  .preview-panel {
    border-left: none;
    border-top: 1px solid rgba(0, 0, 0, 0.1);
  }
}
</style>
