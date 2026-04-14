<!-- src/components/admin/MomentModal.vue -->
<template>
  <BaseModal
    :show="modalStore.showMomentModal"
    width="600px"
    height="auto"
    @close="handleClose"
  >
    <div class="modal-layout">
      <div class="modal-header">
        <h3>{{ isEdit ? '编辑说说' : '发布说说' }}</h3>
      </div>

      <div class="modal-scroll-area">
        <form id="moment-form" @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label>内容 <span class="required">*</span></label>
            <textarea
              v-model="form.content"
              required
              placeholder="分享此刻的想法..."
              class="modal-input"
              rows="5"
              maxlength="1000"
            ></textarea>
            <span class="char-count">{{ form.content.length }}/1000</span>
          </div>

          <div class="form-group">
            <label>图片链接（每行一个）</label>
            <textarea
              v-model="imagesInput"
              placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
              class="modal-input"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label>标签（用逗号分隔）</label>
            <input v-model="tagsInput" placeholder="日常, 思考, 分享" class="modal-input" />
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="form.is_pinned" type="checkbox" />
              <span>置顶显示</span>
            </label>
          </div>
        </form>
      </div>

      <div class="modal-footer">
        <button type="button" class="modal-btn-text" @click="handleCancel">取消</button>
        <button type="submit" form="moment-form" class="modal-btn-primary" :disabled="submitting">
          {{ submitting ? '发布中...' : '发布' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useMomentStore } from '@/views/stores/momentStore'
import { useToast } from '@/composables/useToast'
import BaseModal from '../common/BaseModal.vue'

const modalStore = useGlobalModalStore()
const momentStore = useMomentStore()
const { notify, confirm } = useToast()

const submitting = ref(false)
const isEdit = computed(() => !!modalStore.editingMoment)

const form = reactive({
  content: '',
  images: [] as string[],
  tags: [] as string[],
  is_pinned: false,
})

const imagesInput = ref('')
const tagsInput = ref('')

watch(
  () => modalStore.editingMoment,
  (newVal) => {
    if (newVal) {
      form.content = newVal.content
      form.images = newVal.images || []
      form.tags = newVal.tags || []
      form.is_pinned = newVal.is_pinned
      imagesInput.value = (newVal.images || []).join('\n')
      tagsInput.value = (newVal.tags || []).join(', ')
    } else {
      form.content = ''
      form.images = []
      form.tags = []
      form.is_pinned = false
      imagesInput.value = ''
      tagsInput.value = ''
    }
  },
  { immediate: true },
)

const handleCancel = async () => {
  if (form.content && form.content !== modalStore.editingMoment?.content) {
    const isConfirmed = await confirm('正在编辑中的内容将不会被保存哦！', '真的确定要直接离开吗0w0？')
    if (!isConfirmed) return
  }
  modalStore.closeMomentModal()
}

const handleClose = async () => {
  if (form.content && form.content !== modalStore.editingMoment?.content) {
    const isConfirmed = await confirm('正在编辑中的内容将不会被保存哦！', '真的确定要直接离开吗0w0？')
    if (!isConfirmed) return
  }
  modalStore.closeMomentModal()
}

const handleSubmit = async () => {
  if (!form.content.trim()) {
    notify({ type: 'warning', message: '内容不能为空哦~' })
    return
  }

  submitting.value = true
  try {
    const images = imagesInput.value
      .split('\n')
      .map((url) => url.trim())
      .filter((url) => url)

    const tags = tagsInput.value
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter((t) => t)

    const payload = {
      content: form.content.trim(),
      images,
      tags,
      is_pinned: form.is_pinned,
    }

    if (isEdit.value && modalStore.editingMoment) {
      await momentStore.updateMoment(modalStore.editingMoment.id, payload)
    } else {
      await momentStore.addMoment(payload)
    }

    modalStore.closeMomentModal()
    notify({ type: 'success', message: isEdit.value ? '说说已更新！OvO' : '说说发布成功！OvO' })
  } catch (e) {
    notify({ type: 'error', title: '操作失败了呢…>_<', message: `${e}` })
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
  letter-spacing: 1px;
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

.char-count {
  font-size: 0.8rem;
  color: var(--text-color-secondary);
  text-align: right;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: normal !important;
}

.checkbox-label input[type='checkbox'] {
  width: 1.1rem;
  height: 1.1rem;
  cursor: pointer;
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

textarea.modal-input {
  resize: vertical;
  min-height: 100px;
  font-family: inherit;
  line-height: 1.6;
}
</style>
