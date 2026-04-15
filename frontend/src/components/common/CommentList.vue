<!-- src/components/common/CommentList.vue -->
<template>
  <div class="comment-section">
    <div class="comment-header">
      <h3>
        <i class="fas fa-comments"></i>
        互动评论
        <span class="comment-count">({{ total }})</span>
      </h3>
    </div>

    <CommentEditor
      :article-slug="articleSlug"
      :submitting="commentStore.submitting"
      @submit="handleSubmit"
    />

    <div class="comment-list">
      <div v-if="commentStore.loading" class="loading">
        <i class="fas fa-spinner fa-spin"></i>
        <span>正在加载评论...</span>
      </div>

      <div v-else-if="comments.length === 0" class="empty-state">
        <i class="fas fa-feather"></i>
        <p>还没有评论，来抢沙发吧！OvO</p>
      </div>

      <div v-else>
        <CommentItem
          v-for="comment in comments"
          :key="comment.id"
          :comment="comment"
          :article-slug="articleSlug"
          :is-admin="isAdmin"
          @reply="startReply"
          @delete="handleDelete"
        />
      </div>
    </div>

    <transition name="fade">
      <div v-if="replyTarget" class="reply-editor-wrapper">
        <CommentEditor
          :article-slug="articleSlug"
          :reply-to="replyTarget"
          :submitting="commentStore.submitting"
          @submit="handleReply"
          @cancel-reply="cancelReply"
        />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCommentStore, type Comment } from '@/views/stores/commentStore'
import { useAdminStore } from '@/views/stores/adminStore'
import { useToast } from '@/composables/useToast'
import CommentEditor from './CommentEditor.vue'
import CommentItem from './CommentItem.vue'

interface Props {
  articleSlug: string
}

const props = defineProps<Props>()

const commentStore = useCommentStore()
const adminStore = useAdminStore()
const { notify, confirm } = useToast()

const replyTarget = ref<Comment | null>(null)

const comments = computed(() => commentStore.comments)
const total = computed(() => commentStore.total)
const isAdmin = computed(() => adminStore.isAuthenticated)

const handleSubmit = async (formData: any) => {
  try {
    await commentStore.postComment(formData)
    notify({
      type: 'success',
      message: '评论发表成功！感谢你的留言~',
    })
  } catch (err) {
    notify({
      type: 'error',
      title: '发表失败',
      message: `${err}`,
    })
  }
}

const startReply = (comment: Comment) => {
  replyTarget.value = comment
  setTimeout(() => {
    const wrapper = document.querySelector('.reply-editor-wrapper')
    wrapper?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, 100)
}

const cancelReply = () => {
  replyTarget.value = null
}

const handleReply = async (formData: any) => {
  try {
    await commentStore.postComment(formData)
    replyTarget.value = null
    notify({
      type: 'success',
      message: '回复成功！',
    })
  } catch (err) {
    notify({
      type: 'error',
      title: '回复失败',
      message: `${err}`,
    })
  }
}

const handleDelete = async (comment: Comment) => {
  const isConfirmed = await confirm('删除后无法恢复哦~', '确定要删除这条评论吗？')
  if (isConfirmed) {
    try {
      await commentStore.deleteComment(comment.id)
      notify({
        type: 'success',
        message: '评论已删除',
      })
    } catch (err) {
      notify({
        type: 'error',
        title: '删除失败',
        message: `${err}`,
      })
    }
  }
}
</script>

<style scoped>
.comment-section {
  max-width: 900px;
  margin: 3rem auto;
  padding: 0 1rem;
}

.comment-header {
  margin-bottom: 1.5rem;
}

.comment-header h3 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  color: inherit;
}

.comment-count {
  font-size: 1rem;
  color: #888;
  font-weight: normal;
}

.comment-list {
  margin-top: 2rem;
}

.loading,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #888;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading i,
.empty-state i {
  font-size: 2rem;
  color: #0077ff;
}

.reply-editor-wrapper {
  margin-top: 1.5rem;
  padding-left: 1rem;
  border-left: 3px solid #0077ff;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
