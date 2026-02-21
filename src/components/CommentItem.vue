<template>
  <li class="comment-item">
    <div class="comment-content" @click="toggleReply(comment.id)">
      <b>{{ comment.nickname || comment.username || '匿名用户' }}</b>：{{ comment.content }}
    </div>
    <!-- 回复输入框 -->
    <div v-if="replyingTo === comment.id" class="reply-box">
      <input v-model="replyContent" placeholder="回复内容..." @keyup.enter="submitReply" />
      <button @click="submitReply">发送</button>
      <button @click="cancelReply">取消</button>
    </div>
    <!-- 递归渲染子评论 -->
    <ul v-if="comment.replies.length" class="reply-list">
      <CommentItem v-for="reply in comment.replies" :key="reply.id" :comment="reply"
        @add-reply="$emit('add-reply', $event)" />
    </ul>
  </li>
</template>


<script setup lang="ts">
import { ref } from 'vue'
import type { Comment } from '../views/PoemDetail.vue'

const props = defineProps<{ comment: Comment }>()
const emit = defineEmits(['add-reply'])

const replyingTo = ref<number | null>(null)
const replyContent = ref('')


function toggleReply(id: number) {
  replyingTo.value = replyingTo.value === id ? null : id
  replyContent.value = ''
}
function submitReply() {
  if (!replyContent.value.trim()) return
  emit('add-reply', { parentId: props.comment.id, content: replyContent.value })
  replyingTo.value = null
  replyContent.value = ''
}
function cancelReply() {
  replyingTo.value = null
  replyContent.value = ''
}
</script>

<style>
.reply-box {
  margin-top: 0.3rem;
  display: flex;
  gap: 0.3rem;
  background: linear-gradient(135deg, #fdf6e3 80%, #f7f3ea 100%);
  border: 2px double #bfa06a;
  border-radius: 12px;
  padding: 0.7rem 1rem;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.10);
  align-items: center;
  position: relative;
}

.reply-box::before {
  content: '';
  position: absolute;
  left: 10px;
  top: 10px;
  width: 32px;
  height: 20px;
  opacity: 0.13;
  pointer-events: none;
}

.reply-box input {
  flex: 1;
  padding: 0.45rem 1rem;
  border: 1.5px dashed #e0c097;
  border-radius: 8px;
  font-size: 1.05rem;
  background: #f9f6f2;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  transition: border 0.2s;
}

.reply-box button {
  padding: 0.45rem 1rem;
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1.05rem;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}

.reply-btn {
  margin: 0.5rem 0;  /* 修改为上下边距，移除左侧边距 */
  font-size: 1.05rem;
  color: #a67c52;
  background: linear-gradient(90deg, #fdf6e3 70%, #e0c097 100%);
  border: 1px double #bfa06a;
  border-radius: 8px;
  padding: 6px 18px;
  text-align: center;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  transition: background 0.18s, color 0.18s, box-shadow 0.18s;
  position: relative;
  overflow: hidden;
  letter-spacing: 2px;
}

.reply-btn::after {
  content: '';
  display: inline-block;
  opacity: 0.18;
  margin-left: 6px;
  vertical-align: middle;
}

.reply-btn:hover {
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  box-shadow: 0 4px 16px rgba(180, 160, 120, 0.13);
  text-shadow: 1px 1px 0 #bfa06a;
}

.comment-content:hover {
  cursor: pointer;
}
</style>
