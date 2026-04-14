<!-- src/components/admin/MomentModal.vue -->
<template>
  <BaseModal
    :show="modalStore.showMomentModal"
    width="600px"
    height="auto"
    @close="modalStore.closeMomentModal"
  >
    <div class="modal-layout">
      <div class="modal-header">
        <h3>发布说说</h3>
      </div>

      <div class="modal-scroll-area">
        <form id="moment-form" @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label>想说点什么... <span class="required">*</span></label>
            <textarea
              v-model="form.content"
              required
              placeholder="记录此刻的心情..."
              class="modal-input moment-textarea"
              rows="6"
            ></textarea>
          </div>

          <ImageUploader v-model="imageInput" label="添加图片" multiple />

          <div class="form-group">
            <label>今日心情</label>
            <div class="mood-selector">
              <button
                v-for="mood in moods"
                :key="mood.value"
                type="button"
                class="mood-btn"
                :class="{ 'is-active': form.mood === mood.value }"
                @click="form.mood = form.mood === mood.value ? null : mood.value"
              >
                <span class="mood-emoji">{{ mood.emoji }}</span>
                <span class="mood-label">{{ mood.label }}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <div class="modal-footer">
        <button type="button" class="modal-btn-text" @click="modalStore.closeMomentModal">
          取消
        </button>
        <button type="submit" form="moment-form" class="modal-btn-primary" :disabled="submitting">
          {{ submitting ? '发布中...' : '发布' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useMomentStore } from '@/views/stores/momentStore'
import { useToast } from '@/composables/useToast'

import BaseModal from '../common/BaseModal.vue'
import ImageUploader from '@/components/admin/ImageUploader.vue'

const modalStore = useGlobalModalStore()
const momentStore = useMomentStore()
const { notify } = useToast()

const submitting = ref(false)
const imageInput = ref('')

const moods = [
  { value: 'happy', emoji: '😊', label: '开心' },
  { value: 'excited', emoji: '🎉', label: '激动' },
  { value: 'tired', emoji: '😴', label: '疲惫' },
  { value: 'sad', emoji: '😢', label: '难过' },
  { value: 'thinking', emoji: '🤔', label: '思考' },
]

const form = reactive({
  content: '',
  images: [] as string[],
  mood: null as string | null,
})

watch(imageInput, (newVal) => {
  if (newVal && !form.images.includes(newVal)) {
    form.images.push(newVal)
  }
})

watch(
  () => modalStore.showMomentModal,
  (newVal) => {
    if (!newVal) {
      form.content = ''
      form.images = []
      form.mood = null
      imageInput.value = ''
    }
  },
)

const handleSubmit = async () => {
  submitting.value = true
  try {
    await momentStore.addMoment(form)
    modalStore.closeMomentModal()
    notify({
      type: 'success',
      message: '说说已发布！',
    })
  } catch (e) {
    notify({
      type: 'error',
      title: '发布失败',
      message: `${e}`,
    })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 80vh;
}

.modal-header {
  padding: 1.5rem 2rem 1rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}

.modal-header h3 {
  margin: 0;
  color: var(--accent-color);
  font-size: 1.5rem;
}

.modal-scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 2rem;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-color);
}

.required {
  color: #ff4757;
  margin-left: 4px;
}

.moment-textarea {
  resize: vertical;
  min-height: 120px;
}

.mood-selector {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.mood-btn {
  padding: 0.5rem 1rem;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  color: inherit;
}

.mood-btn:hover {
  border-color: var(--accent-color);
  background: rgba(var(--accent-color-rgb), 0.1);
}

.mood-btn.is-active {
  border-color: var(--accent-color);
  background: var(--accent-color);
  color: white;
}

.mood-emoji {
  font-size: 1.2rem;
}

.mood-label {
  font-size: 0.85rem;
}

.modal-footer {
  padding: 1rem 2rem;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.5);
  flex-shrink: 0;
}
</style>
