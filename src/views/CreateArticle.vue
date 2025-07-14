<template>
  <div class="create-article-container">
    <h2>创作中心</h2>
    <textarea v-model="content" class="article-textarea" placeholder="在这里写下你的作品..."></textarea>
    <button class="submit-btn" @click="submitArticle">发布</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const content = ref('')
function submitArticle() {
  if (!content.value.trim()) {
    alert('内容不能为空！')
    return
  }
  alert('提交成功！')
  content.value = ''
}
</script>

<style scoped>
.create-article-container {
  width: 100%;
  height: 100%;
  margin-left: -1rem;
  padding: 2rem;
  background: #fffbe6;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.10);
  text-align: center;
}

.create-article-container h2{
  text-align: center;
  margin-bottom: 20px;
}

.article-textarea {
  margin-left: 10%;
  width: 80%;
  min-height: 600px;
  padding: 1rem;
  border: 1.5px solid #e0c097;
  border-radius: 8px;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
  resize: vertical;
  font-family: inherit;
}

.submit-btn {
  padding: 0.8rem 2.5rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s;
  margin-left: 10%;
}

.submit-btn:hover {
  background: #a67c52;
}
</style>
