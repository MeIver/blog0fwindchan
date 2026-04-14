<template>
  <div class="markdown-editor">
    <div class="editor-toolbar">
      <button
        v-for="tool in tools"
        :key="tool.name"
        class="toolbar-btn"
        :title="tool.title"
        @click="insertMarkdown(tool)"
      >
        <i :class="tool.icon"></i>
      </button>
      <div class="toolbar-divider"></div>
      <button class="toolbar-btn emoji-trigger" title="插入表情" @click="showEmojiPicker = !showEmojiPicker">
        <i class="fas fa-smile"></i>
      </button>
      <div class="emoji-picker-wrapper" v-if="showEmojiPicker">
        <EmojiPicker @select="insertEmoji" />
      </div>
      <div class="toolbar-divider"></div>
      <button
        :class="['toolbar-btn', 'preview-toggle', { active: showPreview }]"
        title="预览"
        @click="showPreview = !showPreview"
      >
        <i class="fas fa-eye"></i>
      </button>
    </div>

    <div class="editor-content">
      <textarea
        ref="textareaRef"
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        :placeholder="placeholder"
        class="editor-textarea"
      ></textarea>

      <transition name="slide">
        <div v-if="showPreview" class="preview-panel markdown-content">
          <VueMarkdown :source="modelValue || '*暂无内容*'" :options="markdownOptions" />
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import EmojiPicker from './EmojiPicker.vue'
import { VueMarkdown, type MarkdownOptions } from '@/composables/useArticleContent'

const props = defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const showPreview = ref(false)
const showEmojiPicker = ref(false)

const markdownOptions: MarkdownOptions = {
  linkify: true,
  typographer: true,
  html: false,
  breaks: true,
}

const tools = [
  { name: 'bold', icon: 'fas fa-bold', title: '加粗', prefix: '**', suffix: '**' },
  { name: 'italic', icon: 'fas fa-italic', title: '斜体', prefix: '*', suffix: '*' },
  { name: 'strikethrough', icon: 'fas fa-strikethrough', title: '删除线', prefix: '~~', suffix: '~~' },
  { name: 'code', icon: 'fas fa-code', title: '行内代码', prefix: '`', suffix: '`' },
  { name: 'codeblock', icon: 'fas fa-file-code', title: '代码块', prefix: '\n```\n', suffix: '\n```\n' },
  { name: 'link', icon: 'fas fa-link', title: '链接', prefix: '[', suffix: '](url)' },
  { name: 'quote', icon: 'fas fa-quote-left', title: '引用', prefix: '\n> ', suffix: '' },
  { name: 'list', icon: 'fas fa-list-ul', title: '列表', prefix: '\n- ', suffix: '' },
]

const insertMarkdown = (tool: typeof tools[0]) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = props.modelValue.substring(start, end)

  const beforeText = props.modelValue.substring(0, start)
  const afterText = props.modelValue.substring(end)

  const newText = beforeText + tool.prefix + selectedText + tool.suffix + afterText
  emit('update:modelValue', newText)

  setTimeout(() => {
    textarea.focus()
    const newCursorPos = start + tool.prefix.length + selectedText.length
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  }, 0)
}

const insertEmoji = (emoji: string) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd

  const beforeText = props.modelValue.substring(0, start)
  const afterText = props.modelValue.substring(end)

  emit('update:modelValue', beforeText + emoji + afterText)

  showEmojiPicker.value = false

  setTimeout(() => {
    textarea.focus()
    const newCursorPos = start + emoji.length
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  }, 0)
}

const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.emoji-trigger') && !target.closest('.emoji-picker-wrapper')) {
    showEmojiPicker.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.markdown-editor {
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.5);
}

.dark-theme .markdown-editor {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(0, 0, 0, 0.02);
  flex-wrap: wrap;
  position: relative;
}

.dark-theme .editor-toolbar {
  border-bottom-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.02);
}

.toolbar-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: var(--text-color-secondary, #666);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  font-size: 14px;
}

.toolbar-btn:hover {
  background: rgba(0, 0, 0, 0.08);
  color: var(--text-color);
}

.dark-theme .toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.toolbar-btn.active {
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

.emoji-picker-wrapper {
  position: absolute;
  top: 100%;
  right: 8px;
  z-index: 100;
  margin-top: 4px;
}

.editor-content {
  display: flex;
  min-height: 120px;
}

.editor-textarea {
  flex: 1;
  min-height: 120px;
  padding: 12px;
  border: none;
  background: transparent;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  color: var(--text-color);
  font-family: inherit;
}

.editor-textarea:focus {
  outline: none;
}

.editor-textarea::placeholder {
  color: var(--text-color-secondary, #999);
}

.preview-panel {
  flex: 1;
  padding: 12px;
  border-left: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(0, 0, 0, 0.02);
  max-height: 300px;
  overflow-y: auto;
}

.dark-theme .preview-panel {
  border-left-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.02);
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-width: 0;
  padding-left: 0;
  padding-right: 0;
}
</style>
