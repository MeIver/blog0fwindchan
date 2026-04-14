<!-- src/components/admin/AnnouncementModal.vue -->
<template>
  <BaseModal
    :show="modalStore.showAnnouncementModal"
    width="600px"
    height="auto"
    @close="handleClose"
  >
    <div class="modal-layout">
      <!-- 头部 -->
      <div class="modal-header">
        <h3>{{ isEdit ? '编辑公告' : '发布新公告' }}</h3>
      </div>

      <!-- 内容区域 -->
      <div class="modal-scroll-area">
        <form id="announcement-form" @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label>公告内容 <span class="required">*</span></label>
            <textarea
              v-model="form.content"
              required
              placeholder="输入公告内容，支持简单的 HTML 标签如 <a>, <b>, <i>"
              class="modal-input"
              rows="4"
            ></textarea>
            <span class="form-hint">支持 &lt;a&gt;, &lt;b&gt;, &lt;i&gt;, &lt;br&gt; 等基础标签</span>
          </div>

          <div class="form-group">
            <label>公告类型</label>
            <div class="type-options">
              <label
                v-for="t in typeOptions"
                :key="t.value"
                :class="['type-option', { active: form.type === t.value }]"
              >
                <input
                  v-model="form.type"
                  type="radio"
                  :value="t.value"
                  name="announcement-type"
                />
                <span class="type-icon">{{ t.icon }}</span>
                <span class="type-label">{{ t.label }}</span>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="form.is_active" type="checkbox" />
              <span>立即激活显示</span>
            </label>
          </div>
        </form>
      </div>

      <!-- 底部 -->
      <div class="modal-footer">
        <button type="button" class="modal-btn-text" @click="handleCancel">取消</button>
        <button type="submit" form="announcement-form" class="modal-btn-primary" :disabled="submitting">
          {{ submitting ? '提交中...' : '确定' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useAnnouncementStore, type AnnouncementType } from '@/views/stores/announcementStore'
import { useToast } from '@/composables/useToast'

import BaseModal from '../common/BaseModal.vue'

const modalStore = useGlobalModalStore()
const announcementStore = useAnnouncementStore()
const { notify, confirm } = useToast()

const submitting = ref(false)
const isEdit = computed(() => !!modalStore.editingAnnouncement)

const typeOptions = [
  { value: 'info', label: '信息', icon: 'ℹ️' },
  { value: 'warning', label: '警告', icon: '⚠️' },
  { value: 'success', label: '成功', icon: '✅' },
  { value: 'error', label: '错误', icon: '❌' },
] as const

const form = reactive({
  content: '',
  type: 'info' as AnnouncementType,
  is_active: true,
})

// 监听弹窗打开或编辑对象变化，填充表单
watch(
  () => modalStore.editingAnnouncement,
  (newVal) => {
    if (newVal) {
      form.content = newVal.content
      form.type = newVal.type
      form.is_active = newVal.is_active
    } else {
      // 重置表单
      form.content = ''
      form.type = 'info'
      form.is_active = true
    }
  },
  { immediate: true },
)

const handleCancel = async () => {
  if (form.content && form.content !== modalStore.editingAnnouncement?.content) {
    const isConfirmed = await confirm(
      '正在编辑中的公告内容将不会被保存哦！',
      '真的确定要直接离开吗0w0？',
    )
    if (!isConfirmed) return
  }
  modalStore.closeAnnouncementModal()
}

const handleClose = async () => {
  if (form.content && form.content !== modalStore.editingAnnouncement?.content) {
    const isConfirmed = await confirm(
      '正在编辑中的公告内容将不会被保存哦！',
      '真的确定要直接离开吗0w0？',
    )
    if (!isConfirmed) return
  }
  modalStore.closeAnnouncementModal()
}

const handleSubmit = async () => {
  if (!form.content.trim()) {
    notify({
      type: 'warning',
      message: '公告内容不能为空哦~',
    })
    return
  }

  submitting.value = true
  try {
    const payload = {
      content: form.content.trim(),
      type: form.type,
      is_active: form.is_active,
    }

    if (isEdit.value && modalStore.editingAnnouncement) {
      await announcementStore.updateAnnouncement(modalStore.editingAnnouncement.id, payload)
    } else {
      await announcementStore.addAnnouncement(payload)
    }

    modalStore.closeAnnouncementModal()
    notify({
      type: 'success',
      message: isEdit.value ? '公告已更新！OvO' : '新公告发布成功！OvO',
    })
  } catch (e) {
    notify({
      type: 'error',
      title: '操作失败了呢…>_<',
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

.form-hint {
  font-size: 0.8rem;
  color: var(--text-color-secondary, #888);
}

/* 类型选项样式 */
.type-options {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.type-option {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  border: 2px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: transparent;
}

.type-option input {
  display: none;
}

.type-option:hover {
  border-color: var(--accent-color);
}

.type-option.active {
  border-color: var(--accent-color);
  background: rgba(var(--accent-rgb, 99, 102, 241), 0.1);
}

.type-icon {
  font-size: 1rem;
}

.type-label {
  font-size: 0.9rem;
  color: var(--text-color);
}

/* 复选框样式 */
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
