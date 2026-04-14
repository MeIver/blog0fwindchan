<template>
  <BaseModal :show="show" @close="$emit('close')" width="550px">
    <div class="announcement-modal">
      <h3 class="modal-title">
        <i class="fas fa-bullhorn"></i>
        {{ isEdit ? '编辑公告' : '发布新公告' }}
      </h3>
      
      <form @submit.prevent="submitForm" class="announcement-form">
        <div class="form-group">
          <label>公告标题 <span class="required">*</span></label>
          <input
            v-model="form.title"
            type="text"
            class="modal-input"
            placeholder="输入公告标题"
            required
          />
        </div>
        
        <div class="form-group">
          <label>公告内容 <span class="required">*</span></label>
          <textarea
            v-model="form.content"
            class="modal-input textarea"
            placeholder="输入公告内容（支持换行）"
            rows="4"
            required
          ></textarea>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>公告类型</label>
            <select v-model="form.type" class="modal-input">
              <option value="info">信息</option>
              <option value="warning">警告</option>
              <option value="success">成功</option>
              <option value="error">错误</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>状态</label>
            <div class="toggle-switch" :class="{ active: form.is_active }" @click="form.is_active = !form.is_active">
              <div class="toggle-knob"></div>
            </div>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>生效日期</label>
            <input
              v-model="form.start_date"
              type="date"
              class="modal-input"
            />
          </div>
          
          <div class="form-group">
            <label>失效日期</label>
            <input
              v-model="form.end_date"
              type="date"
              class="modal-input"
            />
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" class="modal-btn-text" @click="$emit('close')">
            取消
          </button>
          <button type="submit" class="modal-btn-primary" :disabled="submitting">
            <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
            {{ submitting ? '保存中...' : '保存' }}
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import BaseModal from '@/components/common/BaseModal.vue'
import { useAnnouncementStore } from '@/views/stores/socialStore'
import { useToast } from '@/composables/useToast'
import type { Announcement } from '@/types/social'

const props = defineProps<{
  show: boolean
  announcement: Announcement | null
}>()

const emit = defineEmits(['close'])

const announcementStore = useAnnouncementStore()
const { notify } = useToast()

const isEdit = ref(false)
const submitting = ref(false)

const form = reactive({
  title: '',
  content: '',
  type: 'info' as 'info' | 'warning' | 'success' | 'error',
  is_active: true,
  start_date: '',
  end_date: '',
})

watch(() => props.announcement, (newVal) => {
  if (newVal) {
    isEdit.value = true
    Object.assign(form, {
      title: newVal.title,
      content: newVal.content,
      type: newVal.type,
      is_active: newVal.is_active,
      start_date: newVal.start_date || '',
      end_date: newVal.end_date || '',
    })
  } else {
    isEdit.value = false
    Object.assign(form, {
      title: '',
      content: '',
      type: 'info',
      is_active: true,
      start_date: '',
      end_date: '',
    })
  }
}, { immediate: true })

const submitForm = async () => {
  submitting.value = true
  try {
    const data = {
      ...form,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
    }
    
    if (isEdit.value && props.announcement) {
      await announcementStore.updateAnnouncement(props.announcement.id, data)
      notify({ type: 'success', message: '公告已更新' })
    } else {
      await announcementStore.addAnnouncement(data)
      notify({ type: 'success', message: '公告已发布' })
    }
    
    emit('close')
  } catch (error) {
    notify({ type: 'error', message: '操作失败' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.announcement-modal {
  padding: 2rem;
}

.modal-title {
  margin: 0 0 1.5rem 0;
  font-size: 1.3rem;
  color: var(--accent-color);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.announcement-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-color);
}

.required {
  color: #ff4757;
}

.textarea {
  resize: vertical;
  min-height: 100px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.5rem;
}
</style>
