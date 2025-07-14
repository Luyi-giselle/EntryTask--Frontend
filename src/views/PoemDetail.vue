<template>
  <div class="poem-detail-container">
    <div class="search-bar">
      <input v-model="search" type="text" placeholder="搜索诗歌..." />
      <button @click="onSearch">搜索</button>
    </div>
    <div class="poem-list">
      <div v-for="poem in filteredPoems" :key="poem.id" class="poem-card" @click="goToDetail(poem.id)">
        <h3>{{ poem.title }}</h3>
        <p class="author">{{ poem.author }}</p>
        <p class="content">{{ poem.content.slice(0, 20) }}...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const search = ref('')
const poems = ref([
  { id: 1, title: '静夜思', author: '李白', content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。', appreciation: '表达了思乡之情。' },
  { id: 2, title: '春晓', author: '孟浩然', content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。', appreciation: '描写春天的美好。' },
  { id: 3, title: '登鹳雀楼', author: '王之涣', content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。', appreciation: '意境开阔，气势雄伟。' },
  { id: 4, title: '登鹳雀楼', author: '王之涣', content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。', appreciation: '意境开阔，气势雄伟。' },
  { id: 5, title: '登鹳雀楼', author: '王之涣', content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。', appreciation: '意境开阔，气势雄伟。' }
])

const filteredPoems = computed(() => {
  if (!search.value.trim()) return poems.value //如果search.value 为空（去除空格后），就直接返回所有的诗歌（poems.value）
  return poems.value.filter(poem =>
    poem.title.includes(search.value) || //如果诗歌的标题包含search.value，就返回该诗歌
    poem.author.includes(search.value) || //如果诗歌的作者包含search.value，就返回该诗歌
    poem.content.includes(search.value) //如果诗歌的内容包含search.value，就返回该诗歌
  )
})

function onSearch() {
  // 这里可以扩展为远程搜索
}

function goToDetail(id: number) {
  router.push({ name: 'ArticleDetail', params: { id } })
}
</script>

<style scoped>
.poem-detail-container {
  width: 100%;
  height: 100%;
  margin-left: -1rem;
  padding: 2rem;
  background: #fffbe6;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.10);
}

.search-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  width: 50%;
  margin-left: 25%;
}

.search-bar input {
  flex: 1;
  padding: 0.7rem 1rem;
  border: 1px solid #e0c097;
  border-radius: 6px;
  font-size: 1.1rem;
}

.search-bar button {
  padding: 0.7rem 1.5rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.search-bar button:hover {
  background: #a67c52;
}

.poem-list {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  width: 70%;
  margin-left: 15%;
}

.poem-card {
  background: #fff;
  border: 1.5px solid #e0c097;
  border-radius: 10px;
  padding: 1.2rem 1.5rem;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.poem-card:hover {
  box-shadow: 0 4px 16px rgba(224, 192, 151, 0.18);
}

.poem-card h3 {
  margin: 0 0 0.5rem 0;
  color: #bfa06a;
}

.poem-card .author {
  color: #a67c52;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

.poem-card .content {
  color: #333;
  font-size: 1.1rem;
  line-height: 1.7;
}
</style>
