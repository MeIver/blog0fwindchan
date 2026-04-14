<template>
  <BaseModal :show="show" @close="$emit('close')" width="550px">
    <div class="moment-modal">
      <h3 class="modal-title">
        <i class="fas fa-feather-alt"></i>
        {{ isEdit ? '编辑碎碎念' : '发一条碎碎念' }}
      </h3>
      
      <form @submit.prevent="submitForm" class="moment-form">
        <div class="form-group">
          <label>内容 <span class="required">*</span></label>
          <textarea
            v-model="form.content"
            class="modal-input textarea"
            placeholder="此刻在想什么..."
            rows="5"
            required
          ></textarea>
          <span class="char-count">{{ form.content.length }} / 500</span>
        </div>
        
        <div class="form-group">
          <label>图片链接（每行一个）</label>
          <textarea
            v-model="imagesText"
            class="modal-input textarea"
            placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
            rows="3"
          ></textarea>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>心情</label>
            <input
              v-model="form.mood"
              type="text"
              class="modal-input"
              placeholder="开心、emo中..."
            />
          </div>
          
          <div class="form-group">
            <label>位置</label>
            <input
              v-model="form.location"
              type="text"
              class="modal-input"
              placeholder="北京"
            />
          </div>
        </div>
        
        <div class="form-group">
          <label>可见性</label>
          <div class="visibility-options">
            <button
              type="button"
              class="visibility-btn"
              :class="{ active: form.is_public }"
              @click="form.is_public = true"
            >
              <i class="fas fa-globe"></i>
              公开
            </button>
            <button
              type="button"
              class="visibility-btn"
              :class="{ active: !form.is_public }"
              @click="form.is_public = false"
            >
              <i class="fas fa-lock"></i>
              私密
            </button>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" class="modal-btn-text" @click="$emit('close')">
            取消
          </button>
          <button type="submit" class="modal-btn-primary" :disabled="submitting">
            <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
            {{ submitting ? '发布中...' : '发布' }}
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import BaseModal from '@/components/common/BaseModal.vue'
import { useMomentStore } from '@/views/stores/socialStore'
import { useToast } from '@/composables/useToast'
import type { Moment } from '@/types/social'

const props = defineProps<{
  show: boolean
  moment: Moment | null
}>()

const emit = defineEmits(['close'])

const momentStore = useMomentStore()
const { notify } = useToast()

const isEdit = ref(false)
const submitting = ref(false)

const form = reactive({
  content: '',
  images: [] as string[],
  mood: '',
  location: '',
  is_public: true,
})

const imagesText = computed({
  get: () => form.images.join('\n'),
  set: (val: string) => {
    form.images = val.split('\n').filter((url) => url.trim())
  },
})

watch(() => props.moment, (newVal) => {
  if (newVal) {
    isEdit.value = true
    Object.assign(form, {
      content: newVal.content,
      images: newVal.images || [],
      mood: newVal.mood || '',
      location: newVal.location || '',
      is_public: newVal.is_public,
    })
  } else {
    isEdit.value = false
    Object.assign(form, {
      content: '',
      images: [],
      mood: '',
      location: '',
      is_public: true,
    })
  }
}, { immediate: true })

const submitForm = async () => {
  if (form.content.length > 500) {
    notify({ type: 'warning', message: '内容不能超过500字' })
    return
  }
  
  submitting.value = true
  try {
    const data = {
      content: form.content,
      images: form.images.length > 0 ? form.images : null,
      mood: form.mood || null,
      location: form.location || null,
      is_public: form.is_public,
    }
    
    if (isEdit.value && props.moment) {
      await momentStore.updateMoment(props.moment.id, data)
      notify({ type: 'success', message: '碎碎念已更新' })
    } else {
      await momentStore.addMoment(data)
      notify({ type: 'success', message: '碎碎念已发布' })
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
.moment-modal {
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

.moment-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  position: relative;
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
  min-height: 80px;
}

.char-count {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-color-secondary);
  opacity: 0.6;
}

.visibility-options {
  display: flex;
  gap: 0.8rem;
}

.visibility-btn {
  flex: 1;
  padding: 0.6rem 1rem;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.dark-theme .visibility-btn {
  background: rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.1);
}

.visibility-btn:hover {
  border-color: var(--accent-color);
}

.visibility-btn.active {
  background: var(--accent-color);
  color: white;
  border-color: var(--accent-color);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.5rem;
}
</style>
