<!-- src/components/common/CommentEditor.vue -->
<template>
  <div class="comment-editor">
    <div v-if="replyTo" class="reply-indicator">
      <span class="reply-label">回复 @{{ replyTo.nickname }}：</span>
      <button class="cancel-reply-btn" @click="cancelReply">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <div class="editor-header">
      <div class="user-info">
        <input
          v-model="form.nickname"
          type="text"
          placeholder="你的昵称 *"
          class="input-field nickname-input"
          maxlength="20"
        />
        <input
          v-model="form.email"
          type="email"
          placeholder="邮箱（选填，用于头像）"
          class="input-field email-input"
          maxlength="50"
        />
        <input
          v-model="form.website"
          type="url"
          placeholder="网站（选填）"
          class="input-field website-input"
          maxlength="100"
        />
      </div>

      <div class="toolbar">
        <button
          v-for="btn in toolbarButtons"
          :key="btn.label"
          class="toolbar-btn"
          :title="btn.label"
          @click="insertMarkdown(btn.pattern, btn.cursorOffset)"
        >
          <i :class="btn.icon"></i>
        </button>
        <div class="toolbar-divider"></div>
        <button class="toolbar-btn emoji-btn" title="表情" @click="toggleEmojiPicker">
          <i class="fas fa-smile"></i>
        </button>
        <button
          class="toolbar-btn preview-btn"
          :class="{ active: showPreview }"
          title="预览"
          @click="showPreview = !showPreview"
        >
          <i class="fas fa-eye"></i>
        </button>
      </div>
    </div>

    <div class="emoji-picker" v-if="showEmojiPicker">
      <div class="emoji-grid">
        <button
          v-for="emoji in commonEmojis"
          :key="emoji"
          class="emoji-item"
          @click="insertEmoji(emoji)"
        >
          {{ emoji }}
        </button>
      </div>
    </div>

    <div class="editor-body">
      <textarea
        v-show="!showPreview"
        v-model="form.content"
        class="content-textarea"
        placeholder="写下你的想法... 支持 Markdown 语法哦~"
        rows="5"
        maxlength="2000"
        ref="textareaRef"
      ></textarea>

      <div v-show="showPreview" class="preview-panel markdown-content">
        <VueMarkdown :source="form.content || '（预览区，开始输入就会显示效果啦~）'" :options="markdownOptions" />
      </div>
    </div>

    <div class="editor-footer">
      <span class="char-count">{{ form.content.length }}/2000</span>
      <button
        class="submit-btn"
        :disabled="!form.nickname || !form.content || submitting"
        @click="handleSubmit"
      >
        <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
        <span v-else>{{ replyTo ? '回复' : '发表评论' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useToast } from '@/composables/useToast'
import { useArticleContent } from '@/composables/useArticleContent'
import type { Comment, CommentFormData } from '@/views/stores/commentStore'

interface Props {
  articleSlug: string
  replyTo?: Comment | null
  submitting?: boolean
}

interface Emits {
  (e: 'submit', data: CommentFormData): void
  (e: 'cancelReply'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { notify } = useToast()
const { markdownOptions, VueMarkdown } = useArticleContent()
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const showPreview = ref(false)
const showEmojiPicker = ref(false)

const form = ref<CommentFormData>({
  article_slug: props.articleSlug,
  nickname: '',
  email: '',
  website: '',
  content: '',
  parent_id: null,
})

watch(
  () => props.articleSlug,
  (slug) => {
    form.value.article_slug = slug
  },
)

watch(
  () => props.replyTo,
  (reply) => {
    form.value.parent_id = reply?.id || null
    if (reply) {
      textareaRef.value?.focus()
    }
  },
)

const toolbarButtons = [
  { label: '加粗', icon: 'fas fa-bold', pattern: '**加粗文字**', cursorOffset: 2 },
  { label: '斜体', icon: 'fas fa-italic', pattern: '*斜体文字*', cursorOffset: 1 },
  { label: '链接', icon: 'fas fa-link', pattern: '[显示文字](链接地址)', cursorOffset: 5 },
  { label: '行内代码', icon: 'fas fa-code', pattern: '`代码`', cursorOffset: 1 },
  { label: '引用', icon: 'fas fa-quote-left', pattern: '> 引用文字', cursorOffset: 2 },
]

const commonEmojis = [
  '😀',
  '😂',
  '🥰',
  '😎',
  '🤔',
  '😢',
  '😡',
  '👍',
  '👎',
  '❤️',
  '🎉',
  '🔥',
  '✨',
  '💯',
  '🙏',
  '💪',
]

const insertMarkdown = (pattern: string, cursorOffset: number) => {
  if (!textareaRef.value) return
  const start = textareaRef.value.selectionStart
  const end = textareaRef.value.selectionEnd
  const selectedText = form.value.content.substring(start, end)

  let insertText = pattern
  if (selectedText) {
    insertText = pattern.replace(/加粗文字|斜体文字|显示文字|链接地址|代码|引用文字/, selectedText)
  }

  form.value.content =
    form.value.content.substring(0, start) + insertText + form.value.content.substring(end)

  nextTick(() => {
    if (textareaRef.value) {
      const newCursorPos = start + insertText.length - cursorOffset
      textareaRef.value.selectionStart = textareaRef.value.selectionEnd = newCursorPos
      textareaRef.value.focus()
    }
  })

  showEmojiPicker.value = false
}

const insertEmoji = (emoji: string) => {
  if (!textareaRef.value) return
  const cursorPos = textareaRef.value.selectionStart
  form.value.content =
    form.value.content.substring(0, cursorPos) + emoji + form.value.content.substring(cursorPos)
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.selectionStart = textareaRef.value.selectionEnd = cursorPos + emoji.length
      textareaRef.value.focus()
    }
  })
  showEmojiPicker.value = false
}

const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value
}

const cancelReply = () => {
  form.value.parent_id = null
  form.value.content = ''
  emit('cancelReply')
}

const handleSubmit = () => {
  if (!form.value.nickname.trim()) {
    notify({ type: 'warning', message: '请填写昵称哦~' })
    return
  }
  if (!form.value.content.trim()) {
    notify({ type: 'warning', message: '请输入评论内容哦~' })
    return
  }
  emit('submit', { ...form.value })
  form.value.content = ''
  showPreview.value = false
}
</script>

<style scoped>
.comment-editor {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  padding: 1.5rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .comment-editor {
  background: rgba(30, 30, 30, 0.8);
  border-color: rgba(255, 255, 255, 0.05);
}

.reply-indicator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  margin-bottom: 1rem;
  background: rgba(0, 119, 255, 0.1);
  border-radius: 8px;
  border-left: 3px solid #0077ff;
}

.reply-label {
  color: #0077ff;
  font-weight: 500;
  font-size: 0.9rem;
}

.cancel-reply-btn {
  background: transparent;
  border: none;
  color: #888;
  cursor: pointer;
  padding: 0.25rem;
  transition: color 0.2s;
}

.cancel-reply-btn:hover {
  color: #ff6b6b;
}

.editor-header {
  margin-bottom: 1rem;
}

.user-info {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

@media (max-width: 768px) {
  .user-info {
    grid-template-columns: 1fr;
  }
}

.input-field {
  padding: 0.75rem 1rem;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  transition: all 0.2s;
}

.dark-theme .input-field {
  background: rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.input-field:focus {
  outline: none;
  border-color: #0077ff;
  box-shadow: 0 0 0 3px rgba(0, 119, 255, 0.1);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-theme .toolbar {
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(255, 255, 255, 0.05);
}

.toolbar-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
}

.dark-theme .toolbar-btn {
  color: #aaa;
}

.toolbar-btn:hover {
  background: rgba(0, 119, 255, 0.1);
  color: #0077ff;
}

.toolbar-btn.active {
  background: #0077ff;
  color: white;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background: rgba(0, 0, 0, 0.1);
  margin: 0 0.5rem;
}

.dark-theme .toolbar-divider {
  background: rgba(255, 255, 255, 0.1);
}

.emoji-picker {
  margin-top: 0.5rem;
  padding: 0.75rem;
  background: white;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.dark-theme .emoji-picker {
  background: #2a2a2a;
  border-color: rgba(255, 255, 255, 0.1);
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(16, 1fr);
  gap: 0.25rem;
}

@media (max-width: 768px) {
  .emoji-grid {
    grid-template-columns: repeat(8, 1fr);
  }
}

.emoji-item {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1.2rem;
  transition: background 0.2s;
}

.emoji-item:hover {
  background: rgba(0, 119, 255, 0.1);
}

.editor-body {
  position: relative;
  margin-bottom: 1rem;
}

.content-textarea {
  width: 100%;
  min-height: 150px;
  padding: 1rem;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  font-size: 0.95rem;
  line-height: 1.6;
  resize: vertical;
  transition: all 0.2s;
  font-family: inherit;
}

.dark-theme .content-textarea {
  background: rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.content-textarea:focus {
  outline: none;
  border-color: #0077ff;
  box-shadow: 0 0 0 3px rgba(0, 119, 255, 0.1);
}

.preview-panel {
  min-height: 150px;
  padding: 1rem;
  border: 1px dashed rgba(0, 119, 255, 0.3);
  border-radius: 8px;
  background: rgba(0, 119, 255, 0.02);
}

.dark-theme .preview-panel {
  background: rgba(0, 119, 255, 0.05);
}

.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.char-count {
  font-size: 0.85rem;
  color: #888;
}

.submit-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: #0077ff;
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #0056cc;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 119, 255, 0.3);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
