<template>
  <BaseModal :show="show" @close="$emit('close')" width="500px">
    <div class="friend-request-modal">
      <h3 class="modal-title">
        <i class="fas fa-handshake"></i>
        申请友链
      </h3>
      
      <form @submit.prevent="submitForm" class="request-form">
        <div class="form-group">
          <label>网站名称 <span class="required">*</span></label>
          <input
            v-model="form.name"
            type="text"
            class="modal-input"
            placeholder="您的网站或博客名称"
            required
          />
        </div>
        
        <div class="form-group">
          <label>网站地址 <span class="required">*</span></label>
          <input
            v-model="form.url"
            type="url"
            class="modal-input"
            placeholder="https://example.com"
            required
          />
        </div>
        
        <div class="form-group">
          <label>头像链接</label>
          <input
            v-model="form.avatar"
            type="url"
            class="modal-input"
            placeholder="https://example.com/avatar.png"
          />
        </div>
        
        <div class="form-group">
          <label>网站描述</label>
          <textarea
            v-model="form.desc"
            class="modal-input textarea"
            placeholder="简单介绍一下您的网站..."
            rows="3"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label>联系邮箱</label>
          <input
            v-model="form.email"
            type="email"
            class="modal-input"
            placeholder="your@email.com"
          />
          <span class="form-hint">用于接收审核结果通知</span>
        </div>
        
        <div class="form-actions">
          <button type="button" class="modal-btn-text" @click="$emit('close')">
            取消
          </button>
          <button type="submit" class="modal-btn-primary" :disabled="submitting">
            <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
            {{ submitting ? '提交中...' : '提交申请' }}
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import BaseModal from '@/components/common/BaseModal.vue'
import { useFriendRequestStore } from '@/views/stores/socialStore'
import { useToast } from '@/composables/useToast'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits(['close'])

const friendRequestStore = useFriendRequestStore()
const { notify } = useToast()

const form = reactive({
  name: '',
  url: '',
  avatar: '',
  desc: '',
  email: '',
})

const submitting = ref(false)

const submitForm = async () => {
  if (!form.name || !form.url) {
    notify({ type: 'warning', message: '请填写必填项' })
    return
  }

  submitting.value = true
  try {
    await friendRequestStore.submitRequest({
      name: form.name,
      url: form.url,
      avatar: form.avatar || undefined,
      desc: form.desc || undefined,
      email: form.email || undefined,
    })
    
    notify({
      type: 'success',
      title: '申请已提交',
      message: '感谢您的申请，我会尽快审核~',
    })
    
    Object.assign(form, { name: '', url: '', avatar: '', desc: '', email: '' })
    emit('close')
  } catch (error) {
    notify({ type: 'error', message: '提交失败，请稍后重试' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.friend-request-modal {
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

.request-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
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
  min-height: 80px;
}

.form-hint {
  font-size: 0.8rem;
  color: var(--text-color-secondary);
  opacity: 0.7;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.5rem;
}
</style>
