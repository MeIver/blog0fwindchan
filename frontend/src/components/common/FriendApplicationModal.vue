<!-- src/components/common/FriendApplicationModal.vue -->
<template>
  <BaseModal
    :show="show"
    width="500px"
    height="auto"
    @close="handleClose"
  >
    <div class="modal-layout">
      <div class="modal-header">
        <h3>申请友链</h3>
        <p class="modal-subtitle">欢迎交换友链，审核通过后会显示在友链列表中~</p>
      </div>

      <div class="modal-scroll-area">
        <form id="application-form" @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label>站点名称 <span class="required">*</span></label>
            <input
              v-model="form.name"
              required
              placeholder="你的网站名称"
              class="modal-input"
            />
          </div>

          <div class="form-group">
            <label>站点链接 <span class="required">*</span></label>
            <input
              v-model="form.url"
              type="url"
              required
              placeholder="https://example.com"
              class="modal-input"
            />
          </div>

          <div class="form-group">
            <label>站点描述</label>
            <input
              v-model="form.desc"
              placeholder="一句话介绍你的网站"
              class="modal-input"
            />
          </div>

          <div class="form-group">
            <label>头像链接</label>
            <input
              v-model="form.avatar"
              type="url"
              placeholder="https://example.com/avatar.png"
              class="modal-input"
            />
          </div>

          <div class="form-group">
            <label>联系邮箱</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="your@email.com"
              class="modal-input"
            />
          </div>

          <div class="form-group">
            <label>留言</label>
            <textarea
              v-model="form.message"
              placeholder="想对博主说的话..."
              class="modal-input"
              rows="3"
            ></textarea>
          </div>
        </form>
      </div>

      <div class="modal-footer">
        <button type="button" class="modal-btn-text" @click="handleClose">取消</button>
        <button
          type="submit"
          form="application-form"
          class="modal-btn-primary"
          :disabled="submitting"
        >
          {{ submitting ? '提交中...' : '提交申请' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useFriendApplicationStore } from '@/views/stores/friendApplicationStore'
import { useToast } from '@/composables/useToast'
import BaseModal from './BaseModal.vue'

interface Props {
  show: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
}>()

const friendApplicationStore = useFriendApplicationStore()
const { notify } = useToast()

const submitting = ref(false)

const form = reactive({
  name: '',
  url: '',
  desc: '',
  avatar: '',
  email: '',
  message: ''
})

const handleClose = () => {
  emit('close')
}

const handleSubmit = async () => {
  if (!form.name.trim() || !form.url.trim()) {
    notify({ type: 'warning', message: '请填写必填项' })
    return
  }

  submitting.value = true
  try {
    await friendApplicationStore.submitApplication({
      name: form.name.trim(),
      url: form.url.trim(),
      desc: form.desc.trim(),
      avatar: form.avatar.trim(),
      email: form.email.trim(),
      message: form.message.trim()
    })

    notify({ type: 'success', message: '申请提交成功！请耐心等待审核~' })

    // 重置表单
    form.name = ''
    form.url = ''
    form.desc = ''
    form.avatar = ''
    form.email = ''
    form.message = ''

    handleClose()
  } catch (err: any) {
    notify({
      type: 'error',
      title: '提交失败',
      message: err.response?.data?.error || '请稍后重试'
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

.modal-subtitle {
  margin: 0.5rem 0 0;
  font-size: 0.85rem;
  color: var(--text-color-secondary);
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
