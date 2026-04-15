<template>
  <div class="emoji-picker">
    <div class="emoji-tabs">
      <button
        v-for="(group, index) in emojiGroups"
        :key="group.name"
        :class="['emoji-tab', { active: activeGroup === index }]"
        @click="activeGroup = index"
        :title="group.name"
      >
        {{ group.icon }}
      </button>
    </div>
    <div class="emoji-grid">
      <button
        v-for="emoji in currentEmojis"
        :key="emoji"
        class="emoji-btn"
        @click="selectEmoji(emoji)"
      >
        {{ emoji }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const emit = defineEmits<{
  select: [emoji: string]
}>()

const emojiGroups = [
  {
    name: '表情',
    icon: '😊',
    emojis: [
      '😊', '😂', '🥰', '😍', '🤣', '😭', '😢', '😤', '😠', '🥺',
      '😅', '😁', '🙃', '😉', '😇', '🥳', '🤔', '😴', '🤮', '🤧',
      '😷', '🤒', '🤕', '🥴', '😵', '🤯', '🤠', '🥸', '😎', '🤓',
    ],
  },
  {
    name: '手势',
    icon: '👋',
    emojis: [
      '👍', '👎', '👏', '🙌', '🤝', '👋', '✌️', '🤞', '👌', '🤙',
      '💪', '🦾', '🙏', '✍️', '👋', '🤚', '🖐️', '✋', '🖖', '👊',
      '🤛', '🤜', '🤟', '🤘', '👌', '🤏', '✌️', '🤞', '🤟', '🤘',
    ],
  },
  {
    name: '爱心',
    icon: '❤️',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
      '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️',
    ],
  },
  {
    name: '动物',
    icon: '🐱',
    emojis: [
      '🐱', '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
      '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆',
      '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋',
    ],
  },
  {
    name: '食物',
    icon: '🍕',
    emojis: [
      '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈',
      '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦',
      '🍔', '🍕', '🌭', '🥪', '🌮', '🌯', '🥙', '🥚', '🍳', '🥘',
    ],
  },
  {
    name: '符号',
    icon: '✨',
    emojis: [
      '✨', '⭐', '🌟', '💫', '✅', '❌', '❓', '❗', '💯', '🔥',
      '💥', '💢', '💦', '💨', '🎉', '🎊', '🎁', '🏆', '🥇', '🥈',
      '🥉', '⚽', '🏀', '🎮', '🎲', '🎯', '🎸', '🎹', '🎺', '🎻',
    ],
  },
]

const activeGroup = ref(0)

const currentEmojis = computed(() => emojiGroups[activeGroup.value].emojis)

const selectEmoji = (emoji: string) => {
  emit('select', emoji)
}
</script>

<style scoped>
.emoji-picker {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 8px;
  width: 280px;
  max-height: 300px;
  overflow: hidden;
}

.dark-theme .emoji-picker {
  background: rgba(40, 40, 40, 0.95);
}

.emoji-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.dark-theme .emoji-tabs {
  border-bottom-color: rgba(255, 255, 255, 0.1);
}

.emoji-tab {
  flex: 1;
  padding: 6px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.2s;
}

.emoji-tab:hover {
  background: rgba(0, 0, 0, 0.05);
}

.dark-theme .emoji-tab:hover {
  background: rgba(255, 255, 255, 0.1);
}

.emoji-tab.active {
  background: var(--accent-color, #0077ff);
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.emoji-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.emoji-btn:hover {
  background: rgba(0, 0, 0, 0.08);
  transform: scale(1.15);
}

.dark-theme .emoji-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}
</style>
