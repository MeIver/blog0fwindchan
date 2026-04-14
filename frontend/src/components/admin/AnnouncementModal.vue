<!-- src/components/admin/AnnouncementModal.vue -->
<template>
  <BaseModal
    :show="modalStore.showAnnouncementModal"
    width="600px"
    height="auto"
    @close="modalStore.closeAnnouncementModal"
  >
    <div class="modal-layout">
      <div class="modal-header">
        <h3>{{ isEdit ? '编辑公告' : '发布公告' }}</h3>
      </div>

      <div class="modal-scroll-area">
        <form id="announcement-form" @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label>公告内容 <span class="required">*</span></label>
            <textarea
              v-model="form.content"
              required
              placeholder="输入公告内容..."
              class="modal-input"
              rows="4"
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>优先级</label>
              <input
                v-model.number="form.priority"
                type="number"
                placeholder="数字越大越靠前"
                class="modal-input"
              />
            </div>

            <div class="form-group">
              <label>过期日期</label>
              <input
                v-model="form.expire_date"
                type="date"
                class="modal-input"
              />
            </div>
          </div>

          <div class="form-group" v-if="isEdit">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.active" />
              <span>启用公告</span>
            </label>
          </div>
        </form>
      </div>

      <div class="modal-footer">
        <button type="button" class="modal-btn-text" @click="modalStore.closeAnnouncementModal">
          取消
        </button>
        <button type="submit" form="announcement-form" class="modal-btn-primary" :disabled="submitting">
          {{ submitting ? '发布中...' : (isEdit ? '保存' : '发布') }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useGlobalModalStore } from '@/views/stores/globalModalStore'
import { useAnnouncementStore } from '@/views/stores/announcementStore'
import { useToast } from '@/composables/useToast'

import BaseModal from '../common/BaseModal.vue'

const modalStore = useGlobalModalStore()
const announcementStore = useAnnouncementStore()
const { notify } = useToast()

const submitting = ref(false)
const isEdit = computed(() => !!modalStore.editingAnnouncement)

const form = reactive({
  content: '',
  priority: 0,
  active: true,
  expire_date: null as string | null,
})

watch(
  () => modalStore.editingAnnouncement,
  (newVal) => {
    if (newVal) {
      form.content = newVal.content
      form.priority = newVal.priority
      form.active = newVal.active
      form.expire_date = newVal.expire_date
    } else {
      form.content = ''
      form.priority = 0
      form.active = true
      form.expire_date = null
    }
  },
  { immediate: true },
)

const handleSubmit = async () => {
  submitting.value = true
  try {
    if (isEdit.value && modalStore.editingAnnouncement) {
      await announcementStore.updateAnnouncement(modalStore.editingAnnouncement.id, form)
    } else {
      await announcementStore.addAnnouncement(form)
    }

    modalStore.closeAnnouncementModal()
    notify({
      type: 'success',
      message: isEdit.value ? '公告已更新！' : '公告已发布！',
    })
  } catch (e) {
    notify({
      type: 'error',
      title: '操作失败',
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

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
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

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: normal !important;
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

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
